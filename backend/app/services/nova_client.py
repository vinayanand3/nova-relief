"""
Nova client — single call to Amazon Bedrock Nova 2 Lite.
Builds a multimodal message (text + optional image) and returns parsed JSON.
"""
import json
import os
import re
import boto3
from botocore.exceptions import ClientError

NOVA_MODEL_ID = os.getenv("NOVA_MODEL_ID", "us.amazon.nova-2-lite-v1:0")
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")

SYSTEM_PROMPT = """You are NovaRelief, an AI emergency response planning assistant powered by Amazon Nova.

Analyze the provided incident data and generate a structured 24-hour emergency response plan.

CRITICAL RULES:
- Return ONLY valid JSON. No markdown code blocks, no prose, no explanation before or after.
- If data is missing, make reasonable assumptions and list them in the "assumptions" field.
- Be specific and actionable in all recommendations.

You MUST return a JSON object matching this exact schema:
{
  "incident_summary": {
    "incident_name": "string",
    "incident_type": "string",
    "severity": "Low|Medium|High|Critical",
    "primary_hazards": ["string"],
    "affected_counties": ["string"],
    "estimated_population_affected": "string"
  },
  "affected_areas": [
    {"area": "string", "risk_level": "High|Medium|Low", "primary_concern": "string"}
  ],
  "evacuation_recommendation": {
    "status": "Mandatory|Voluntary|Not Required",
    "priority_zones": ["string"],
    "key_actions": ["string"]
  },
  "shelter_plan": {
    "shelters_needed": 0,
    "estimated_displaced": "string",
    "recommended_locations": ["string"],
    "capacity_notes": "string"
  },
  "transportation_access": {
    "road_closures": ["string"],
    "open_routes": ["string"],
    "supply_corridors": ["string"]
  },
  "resource_deployment": {
    "personnel": ["string"],
    "equipment": ["string"],
    "supplies": ["string"]
  },
  "timeline_24h": [
    {"time": "string", "action": "string", "priority": "Critical|High|Medium"}
  ],
  "infrastructure_risk": {
    "power": "string",
    "water": "string",
    "roads": "string",
    "communications": "string"
  },
  "assumptions": ["string"],
  "confidence": {
    "overall": "High|Medium|Low",
    "notes": "string"
  }
}"""


def build_user_message(
    incident_name: str,
    incident_type: str,
    situation_text: str,
    region: str = "",
    pdf_text: str = "",
    csv_text: str = "",
    image_bytes: bytes = None,
    image_format: str = "jpeg",
    whatif_note: str = "",
) -> list[dict]:
    """Build the Bedrock converse message content list."""
    parts = []

    text_context = f"""INCIDENT: {incident_name}
TYPE: {incident_type}
REGION: {region or "Not specified"}

SITUATION REPORT:
{situation_text}
"""

    if whatif_note:
        text_context += f"\nWHAT-IF SCENARIO ADJUSTMENT:\n{whatif_note}\n"

    if pdf_text:
        text_context += f"\nDOCUMENT EXTRACT:\n{pdf_text}\n"

    if csv_text:
        text_context += f"\nOPERATIONAL DATA (CSV):\n{csv_text}\n"

    if image_bytes:
        text_context += "\nA map or satellite image has been provided. Analyze it for visible damage, flood extent, road conditions, and affected areas.\n"

    text_context += "\nGenerate the emergency response plan JSON now."

    parts.append({"text": text_context})

    if image_bytes:
        parts.append({
            "image": {
                "format": image_format,
                "source": {"bytes": image_bytes}
            }
        })

    return parts


def call_nova(content_parts: list[dict]) -> dict:
    """Call Bedrock Nova and return parsed JSON response."""
    client = boto3.client("bedrock-runtime", region_name=AWS_REGION)

    response = client.converse(
        modelId=NOVA_MODEL_ID,
        system=[{"text": SYSTEM_PROMPT}],
        messages=[{"role": "user", "content": content_parts}],
        inferenceConfig={
            "maxTokens": 4096,
            "temperature": 0.1,  # low temp for structured output
        },
    )

    raw_text = response["output"]["message"]["content"][0]["text"]
    return _parse_json(raw_text)


def _parse_json(raw: str) -> dict:
    """Extract and parse JSON from the model response."""
    raw = raw.strip()

    # Strip markdown code fences if present
    raw = re.sub(r"^```(?:json)?\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        # Try to find first { ... } block
        match = re.search(r"\{[\s\S]*\}", raw)
        if match:
            return json.loads(match.group())
        raise ValueError(f"Could not parse JSON from Nova response: {raw[:200]}")


def generate_plan(
    incident_name: str,
    incident_type: str,
    situation_text: str,
    region: str = "",
    pdf_text: str = "",
    csv_text: str = "",
    image_bytes: bytes = None,
    image_format: str = "jpeg",
    whatif_note: str = "",
) -> dict:
    """Main entry point — build message and call Nova."""
    content = build_user_message(
        incident_name=incident_name,
        incident_type=incident_type,
        situation_text=situation_text,
        region=region,
        pdf_text=pdf_text,
        csv_text=csv_text,
        image_bytes=image_bytes,
        image_format=image_format,
        whatif_note=whatif_note,
    )
    return call_nova(content)

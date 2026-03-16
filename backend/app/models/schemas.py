from pydantic import BaseModel
from typing import Optional


class AnalyzeRequest(BaseModel):
    incident_name: str
    incident_type: str
    situation_text: str
    region: Optional[str] = ""
    whatif_note: Optional[str] = ""  # for what-if scenario replanning


# Response models (mirrors the JSON Nova returns)
class IncidentSummary(BaseModel):
    incident_name: str
    incident_type: str
    severity: str
    primary_hazards: list[str]
    affected_counties: list[str]
    estimated_population_affected: str


class AffectedArea(BaseModel):
    area: str
    risk_level: str
    primary_concern: str


class EvacuationRecommendation(BaseModel):
    status: str
    priority_zones: list[str]
    key_actions: list[str]


class ShelterPlan(BaseModel):
    shelters_needed: int
    estimated_displaced: str
    recommended_locations: list[str]
    capacity_notes: str


class TransportationAccess(BaseModel):
    road_closures: list[str]
    open_routes: list[str]
    supply_corridors: list[str]


class ResourceDeployment(BaseModel):
    personnel: list[str]
    equipment: list[str]
    supplies: list[str]


class TimelineItem(BaseModel):
    time: str
    action: str
    priority: str


class InfrastructureRisk(BaseModel):
    power: str
    water: str
    roads: str
    communications: str


class Confidence(BaseModel):
    overall: str
    notes: str


class PlanResponse(BaseModel):
    incident_summary: IncidentSummary
    affected_areas: list[AffectedArea]
    evacuation_recommendation: EvacuationRecommendation
    shelter_plan: ShelterPlan
    transportation_access: TransportationAccess
    resource_deployment: ResourceDeployment
    timeline_24h: list[TimelineItem]
    infrastructure_risk: InfrastructureRisk
    assumptions: list[str]
    confidence: Confidence

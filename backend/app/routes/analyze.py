from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional

from app.services.file_parser import parse_pdf, parse_csv, encode_image
from app.services.nova_client import generate_plan

router = APIRouter()


@router.post("/analyze")
async def analyze(
    incident_name: str = Form(...),
    incident_type: str = Form(...),
    situation_text: str = Form(...),
    region: Optional[str] = Form(""),
    whatif_note: Optional[str] = Form(""),
    pdf_file: Optional[UploadFile] = File(None),
    csv_file: Optional[UploadFile] = File(None),
    image_file: Optional[UploadFile] = File(None),
):
    # Parse uploaded files
    pdf_text = ""
    if pdf_file and pdf_file.filename:
        pdf_bytes = await pdf_file.read()
        pdf_text = parse_pdf(pdf_bytes)

    csv_text = ""
    if csv_file and csv_file.filename:
        csv_bytes = await csv_file.read()
        csv_text = parse_csv(csv_bytes)

    image_bytes = None
    image_format = "jpeg"
    if image_file and image_file.filename:
        raw = await image_file.read()
        image_bytes, image_format = encode_image(raw, image_file.filename)

    try:
        plan = generate_plan(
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
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    return plan

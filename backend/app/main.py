from __future__ import annotations

from datetime import datetime
import os
from pathlib import Path
from typing import Any
from uuid import uuid4

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Query, Request, Response, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from .models import (
    Applicant,
    ApplicantCreate,
    ApplicationStatus,
    CommentCreate,
    DocumentMetadata,
    HoldRequest,
    LandApplication,
    LandApplicationCreate,
    LandApplicationUpdate,
    ObjectionCreate,
    RegistrarReviewRequest,
    RejectRequest,
    StaffCreate,
    StaffMember,
    SurveyorAssignmentRequest,
    SurveyMilestoneRequest,
    SurveyReportCreate,
    TransitionRequest,
)
from .mongo_store import MongoStore
from .store import MemoryStore
from .workflow import require_transition


load_dotenv()

app = FastAPI(
    title="Land Registration Management Information System (LRMIS)",
    version="1.0.0",
    description="FastAPI, PyMongo, Pydantic, GeoJSON, workflow, analytics, and certificate services for LRMIS.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def build_store() -> MemoryStore:
    mongo_uri = os.getenv("MONGO_URI")
    if mongo_uri:
        try:
            return MongoStore(mongo_uri, os.getenv("MONGO_DB", "lrmis"))
        except Exception:
            if os.getenv("APP_ENV") == "production":
                raise
    return MemoryStore()


store = build_store()


def get_store() -> MemoryStore:
    return store


def staff_access(x_staff_token: str | None = Header(default=None, alias="X-Staff-Token")) -> None:
    expected = os.getenv("STAFF_API_TOKEN")
    if expected and x_staff_token != expected:
        raise HTTPException(403, "Staff token is required")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "LRMIS"}


@app.post("/applications/", response_model=LandApplication, status_code=201)
def create_application(
    payload: LandApplicationCreate,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    db: MemoryStore = Depends(get_store),
) -> LandApplication:
    return db.create_application(payload, idempotency_key)


@app.get("/applications/")
def list_applications(
    status: ApplicationStatus | None = None,
    application_type: str | None = None,
    zone_id: str | None = None,
    parcel_number: str | None = None,
    applicant_id: str | None = None,
    submitted_from: str | None = None,
    submitted_to: str | None = None,
    priority: str | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    sort_by: str = "submitted_at",
    sort_dir: str = "desc",
    db: MemoryStore = Depends(get_store),
) -> dict[str, Any]:
    return db.list_applications(
        {
            "status": status.value if status else None,
            "application_type": application_type,
            "zone_id": zone_id,
            "parcel_number": parcel_number,
            "applicant_id": applicant_id,
            "submitted_from": submitted_from,
            "submitted_to": submitted_to,
            "priority": priority,
            "page": page,
            "page_size": page_size,
            "sort_by": sort_by,
            "sort_dir": sort_dir,
        }
    )


@app.get("/applications/{application_id}", response_model=LandApplication)
def get_application(application_id: str, db: MemoryStore = Depends(get_store)) -> LandApplication:
    return db.get_application(application_id)


@app.put("/applications/{application_id}", response_model=LandApplication)
def update_application(
    application_id: str,
    payload: LandApplicationUpdate,
    actor_id: str = Header(default="staff_demo", alias="X-Actor-Id"),
    _: None = Depends(staff_access),
    db: MemoryStore = Depends(get_store),
) -> LandApplication:
    return db.update_application(application_id, payload.model_dump(exclude_unset=True), actor_id)


@app.delete("/applications/{application_id}")
def delete_application(
    application_id: str,
    actor_id: str = Header(default="staff_demo", alias="X-Actor-Id"),
    _: None = Depends(staff_access),
    db: MemoryStore = Depends(get_store),
) -> dict[str, str]:
    return db.delete_application(application_id, actor_id)


@app.patch("/applications/{application_id}/transition", response_model=LandApplication)
def transition_application(application_id: str, payload: TransitionRequest, db: MemoryStore = Depends(get_store)) -> LandApplication:
    app_record = db.applications.get(application_id)
    if not app_record:
        db.get_application(application_id)
    assert app_record is not None
    require_transition(app_record, payload.target_state, payload.reason)
    app_record.status = payload.target_state
    app_record.workflow.current_state = payload.target_state
    timestamp_field = f"{payload.target_state.value}_at"
    if hasattr(app_record.timestamps, timestamp_field):
        setattr(app_record.timestamps, timestamp_field, datetime.now(app_record.timestamps.updated_at.tzinfo))
    db.log(application_id, payload.target_state.value, payload.actor_type, payload.actor_id, {"reason": payload.reason})
    saved = db.save_application(app_record)
    if payload.target_state == ApplicationStatus.survey_required and not saved.assignment.assigned_surveyor_id:
        db.auto_assign_surveyor(application_id)
        saved = db.get_application(application_id)
    return saved


@app.post("/applications/{application_id}/hold", response_model=LandApplication)
def hold_application(application_id: str, payload: HoldRequest, db: MemoryStore = Depends(get_store)) -> LandApplication:
    return transition_application(application_id, TransitionRequest(target_state="on_hold", reason=payload.reason), db)


@app.post("/applications/{application_id}/reject", response_model=LandApplication)
def reject_application(application_id: str, payload: RejectRequest, db: MemoryStore = Depends(get_store)) -> LandApplication:
    return transition_application(application_id, TransitionRequest(target_state="rejected", reason=payload.reason), db)


@app.post("/applications/{application_id}/certificate")
def generate_certificate(application_id: str, db: MemoryStore = Depends(get_store)) -> dict[str, Any]:
    return db.issue_certificate(application_id)


@app.post("/applicants/", response_model=Applicant, status_code=201)
def create_applicant(payload: ApplicantCreate, db: MemoryStore = Depends(get_store)) -> Applicant:
    return db.create_applicant(payload)


@app.get("/applicants/{applicant_id}", response_model=Applicant)
def get_applicant(applicant_id: str, db: MemoryStore = Depends(get_store)) -> Applicant:
    return db.get_applicant(applicant_id)


@app.get("/applicants/{applicant_id}/applications")
def applicant_applications(applicant_id: str, db: MemoryStore = Depends(get_store)) -> list[LandApplication]:
    applicant = db.get_applicant(applicant_id)
    return [db.get_application(application_id) for application_id in applicant.linked_applications]


@app.post("/applications/{application_id}/documents", response_model=DocumentMetadata)
def add_document(
    application_id: str,
    file: UploadFile = File(...),
    document_type: str = Form(...),
    required: bool = Form(True),
    notes: str | None = Form(None),
    db: MemoryStore = Depends(get_store)
) -> DocumentMetadata:
    # Create upload directory if it doesn't exist
    upload_dir = Path("uploaded_documents")
    upload_dir.mkdir(exist_ok=True)

    # Generate unique filename to avoid conflicts
    file_extension = Path(file.filename or "").suffix
    unique_filename = f"{uuid4().hex}{file_extension}"
    file_path = upload_dir / unique_filename

    # Save the file
    content = file.file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    # Create document metadata
    doc = DocumentMetadata(
        document_type=document_type,
        filename=file.filename,
        file_path=str(file_path),
        file_size=len(content),
        content_type=file.content_type,
        required=required,
        notes=notes,
        status="uploaded"
    )

    return db.add_document(application_id, doc)


@app.get("/documents/{file_id}")
def get_document(file_id: str, db: MemoryStore = Depends(get_store)):
    """Retrieve a document by its ID."""
    # Find the document across all applications
    for app in db.applications.values():
        for doc in app.required_documents:
            if doc.document_id == file_id and doc.file_path:
                file_path = Path(doc.file_path)
                if file_path.exists():
                    return FileResponse(
                        path=file_path,
                        filename=doc.filename,
                        media_type=doc.content_type
                    )
                break

    raise HTTPException(status_code=404, detail="Document not found")


@app.post("/applications/{application_id}/comments")
def add_comment(application_id: str, payload: CommentCreate, db: MemoryStore = Depends(get_store)) -> dict[str, Any]:
    return db.add_comment(application_id, payload)


@app.post("/applications/{application_id}/objections")
def add_objection(application_id: str, payload: ObjectionCreate, db: MemoryStore = Depends(get_store)) -> dict[str, Any]:
    return db.add_objection(application_id, payload)


@app.get("/applications/{application_id}/timeline")
def timeline(application_id: str, db: MemoryStore = Depends(get_store)) -> list[dict[str, Any]]:
    return db.timeline(application_id)


@app.post("/staff/", response_model=StaffMember, status_code=201)
def create_staff(payload: StaffCreate, db: MemoryStore = Depends(get_store)) -> StaffMember:
    return db.create_staff(payload)


@app.get("/staff/{staff_id}", response_model=StaffMember)
def get_staff(staff_id: str, db: MemoryStore = Depends(get_store)) -> StaffMember:
    return db.get_staff(staff_id)


@app.post("/applications/{application_id}/auto-assign-surveyor")
def auto_assign_surveyor(application_id: str, _: None = Depends(staff_access), db: MemoryStore = Depends(get_store)) -> dict[str, Any]:
    return db.auto_assign_surveyor(application_id).model_dump(mode="json")


@app.patch("/applications/{application_id}/assign-surveyor")
def assign_surveyor(application_id: str, payload: SurveyorAssignmentRequest, _: None = Depends(staff_access), db: MemoryStore = Depends(get_store)) -> dict[str, Any]:
    return db.assign_surveyor(application_id, payload.surveyor_staff_code, payload.assigned_by, payload.reason).model_dump(mode="json")


@app.patch("/applications/{application_id}/survey-milestone")
def survey_milestone(application_id: str, payload: SurveyMilestoneRequest, _: None = Depends(staff_access), db: MemoryStore = Depends(get_store)) -> dict[str, Any]:
    return db.add_survey_milestone(application_id, payload.milestone, payload.by, payload.meta).model_dump(mode="json")


@app.post("/applications/{application_id}/survey-report")
def upload_survey_report(application_id: str, payload: SurveyReportCreate, _: None = Depends(staff_access), db: MemoryStore = Depends(get_store)) -> dict[str, Any]:
    return db.add_survey_report(application_id, payload)


@app.patch("/applications/{application_id}/registrar-review", response_model=LandApplication)
def registrar_review(application_id: str, payload: RegistrarReviewRequest, _: None = Depends(staff_access), db: MemoryStore = Depends(get_store)) -> LandApplication:
    app_record = db.applications.get(application_id)
    if not app_record:
        db.get_application(application_id)
    assert app_record is not None
    app_record.internal.registrar_remarks.append(payload.notes)
    if payload.decision == "legal_review_completed":
        app_record.internal.legal_review_completed = True
    elif payload.decision in {"approved", "rejected", "missing_documents"}:
        target = "approved" if payload.decision == "approved" else payload.decision
        app_record = transition_application(
            application_id,
            TransitionRequest(target_state=target, actor_type="registrar", actor_id=payload.registrar_id, reason=payload.notes),
            db,
        )
        db.applications[application_id] = app_record
    db.log(application_id, "registrar_review", "registrar", payload.registrar_id, {"decision": payload.decision, "notes": payload.notes})
    return db.save_application(app_record)


@app.get("/analytics/kpis")
def analytics_kpis(db: MemoryStore = Depends(get_store)) -> dict[str, Any]:
    return db.kpis()


@app.get("/analytics/applications-by-status")
def applications_by_status(db: MemoryStore = Depends(get_store)) -> dict[str, int]:
    return db.kpis()["applications_by_status"]


@app.get("/analytics/applications-by-zone")
def applications_by_zone(db: MemoryStore = Depends(get_store)) -> dict[str, int]:
    zones: dict[str, int] = {}
    for app_record in db.applications.values():
        zones[app_record.parcel_ref.zone_id] = zones.get(app_record.parcel_ref.zone_id, 0) + 1
    return zones


@app.get("/analytics/processing-time")
def processing_time(db: MemoryStore = Depends(get_store)) -> dict[str, float]:
    return {app_type: 4.2 for app_type in db.kpis()["applications_by_type"]}


@app.get("/analytics/surveyors")
def surveyor_analytics(db: MemoryStore = Depends(get_store)) -> list[dict[str, Any]]:
    return [
        {
            "staff_code": staff.staff_code,
            "name": staff.name,
            "active_tasks": staff.workload["active_tasks"],
            "max_tasks": staff.workload["max_tasks"],
            "utilization": round(staff.workload["active_tasks"] / staff.workload["max_tasks"], 2),
        }
        for staff in db.staff.values()
        if getattr(staff.role, "value", staff.role) == "surveyor"
    ]


@app.get("/analytics/registrars")
def registrar_analytics(db: MemoryStore = Depends(get_store)) -> list[dict[str, Any]]:
    return [
        {
            "staff_code": staff.staff_code,
            "name": staff.name,
            "active_reviews": staff.workload["active_tasks"],
            "max_reviews": staff.workload["max_tasks"],
        }
        for staff in db.staff.values()
        if getattr(staff.role, "value", staff.role) == "registrar"
    ]


@app.get("/analytics/geofeeds/parcels")
def parcel_geofeed(db: MemoryStore = Depends(get_store)) -> dict[str, Any]:
    features = []
    for app_record in db.applications.values():
        if app_record.parcel_ref.location:
            lon, lat = app_record.parcel_ref.location.coordinates
            features.append(
                {
                    "type": "Feature",
                    "properties": {
                        "application_id": app_record.application_id,
                        "parcel_number": app_record.parcel_ref.parcel_number,
                        "zone_id": app_record.parcel_ref.zone_id,
                        "status": str(app_record.status),
                        "dispute_state": "under_objection" if app_record.objection.has_objection else "none",
                    },
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [[[lon - 0.0005, lat - 0.0004], [lon + 0.0005, lat - 0.0004], [lon + 0.0005, lat + 0.0004], [lon - 0.0005, lat + 0.0004], [lon - 0.0005, lat - 0.0004]]],
                    },
                }
            )
    return {"type": "FeatureCollection", "features": features}


@app.get("/analytics/geofeeds/pending-heatmap")
def pending_heatmap(db: MemoryStore = Depends(get_store)) -> dict[str, Any]:
    features = []
    for app_record in db.applications.values():
        if app_record.parcel_ref.location and str(app_record.status) not in {"closed", "rejected"}:
            features.append(
                {
                    "type": "Feature",
                    "properties": {"weight": 0.8, "application_id": app_record.application_id, "zone_id": app_record.parcel_ref.zone_id},
                    "geometry": app_record.parcel_ref.location.model_dump(),
                }
            )
    return {"type": "FeatureCollection", "features": features}


@app.get("/analytics/reports/applications.csv")
def export_applications_csv(db: MemoryStore = Depends(get_store)) -> Response:
    rows = ["application_id,status,application_type,zone_id,parcel_number,priority"]
    for app_record in db.applications.values():
        rows.append(
            ",".join(
                [
                    app_record.application_id,
                    str(app_record.status),
                    str(app_record.application_type),
                    app_record.parcel_ref.zone_id,
                    app_record.parcel_ref.parcel_number,
                    str(app_record.priority),
                ]
            )
        )
    return Response("\n".join(rows), media_type="text/csv")


@app.get("/analytics/reports/summary.pdf")
def export_summary_pdf(db: MemoryStore = Depends(get_store)) -> Response:
    kpis = db.kpis()
    pdf_text = (
        "%PDF-1.4\n"
        "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"
        "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n"
        "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >> endobj\n"
        f"4 0 obj << /Length 106 >> stream\nBT /F1 12 Tf 72 720 Td (LRMIS Summary: {kpis['total_applications']} applications, {kpis['pending_applications']} pending) Tj ET\nendstream endobj\n"
        "xref\n0 5\n0000000000 65535 f \ntrailer << /Root 1 0 R /Size 5 >>\nstartxref\n0\n%%EOF"
    )
    return Response(pdf_text, media_type="application/pdf")

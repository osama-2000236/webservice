from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Any, Literal
from uuid import uuid4

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class ApplicationStatus(str, Enum):
    submitted = "submitted"
    pre_checked = "pre_checked"
    survey_required = "survey_required"
    surveyed = "surveyed"
    legal_review = "legal_review"
    approved = "approved"
    certificate_issued = "certificate_issued"
    closed = "closed"
    rejected = "rejected"
    on_hold = "on_hold"
    missing_documents = "missing_documents"
    under_objection = "under_objection"


class ApplicationType(str, Enum):
    first_registration = "first_registration"
    ownership_transfer = "ownership_transfer"
    parcel_subdivision = "parcel_subdivision"
    parcel_merge = "parcel_merge"
    boundary_correction = "boundary_correction"
    certificate_request = "certificate_request"


class ApplicantType(str, Enum):
    citizen = "citizen"
    lawyer = "lawyer"
    company = "company"
    surveyor = "surveyor"
    authorized_representative = "authorized_representative"


class VerificationState(str, Enum):
    unverified = "unverified"
    verified = "verified"
    suspended = "suspended"


class StaffRole(str, Enum):
    surveyor = "surveyor"
    registrar = "registrar"
    officer = "officer"
    manager = "manager"


class Priority(str, Enum):
    low = "low"
    normal = "normal"
    high = "high"
    urgent = "urgent"


class GeoJSONPoint(BaseModel):
    type: Literal["Point"] = "Point"
    coordinates: tuple[float, float]

    @field_validator("coordinates")
    @classmethod
    def valid_lon_lat(cls, value: tuple[float, float]) -> tuple[float, float]:
        lon, lat = value
        if not (-180 <= lon <= 180 and -90 <= lat <= 90):
            raise ValueError("GeoJSON point must be [longitude, latitude]")
        return value


class GeoJSONPolygon(BaseModel):
    type: Literal["Polygon"] = "Polygon"
    coordinates: list[list[list[float]]]

    @model_validator(mode="after")
    def validate_polygon(self) -> "GeoJSONPolygon":
        if not self.coordinates or not self.coordinates[0] or len(self.coordinates[0]) < 4:
            raise ValueError("Polygon must contain a closed ring with at least four points")
        first = self.coordinates[0][0]
        last = self.coordinates[0][-1]
        if first != last:
            raise ValueError("Polygon ring must be closed")
        return self


class ApplicantRef(BaseModel):
    applicant_id: str
    applicant_type: ApplicantType
    submitted_by_representative: bool = False


class ParcelRef(BaseModel):
    parcel_id: str | None = None
    parcel_number: str = Field(min_length=1)
    block_number: str = Field(min_length=1)
    basin_number: str = Field(min_length=1)
    zone_id: str = Field(min_length=1)
    location: GeoJSONPoint | None = None
    geometry: GeoJSONPolygon | None = None
    current_owner_refs: list[dict[str, Any]] = []
    area_sqm: float | None = Field(default=None, gt=0)
    land_use: str | None = None


class DocumentMetadata(BaseModel):
    document_id: str = Field(default_factory=lambda: f"DOC-{uuid4().hex[:8].upper()}")
    document_type: str
    filename: str | None = None
    file_path: str | None = None
    file_size: int | None = None
    content_type: str | None = None
    required: bool = True
    status: Literal["missing", "uploaded", "pending_review", "verified", "rejected"] = "uploaded"
    uploaded_at: datetime = Field(default_factory=utcnow)
    verified_by: str | None = None
    notes: str | None = None


class Workflow(BaseModel):
    current_state: ApplicationStatus = ApplicationStatus.submitted
    allowed_next: list[ApplicationStatus] = []
    transition_rules_version: str = "v1.0"


class Timestamps(BaseModel):
    submitted_at: datetime = Field(default_factory=utcnow)
    pre_checked_at: datetime | None = None
    survey_required_at: datetime | None = None
    surveyed_at: datetime | None = None
    legal_review_at: datetime | None = None
    approved_at: datetime | None = None
    certificate_issued_at: datetime | None = None
    closed_at: datetime | None = None
    updated_at: datetime = Field(default_factory=utcnow)


class Assignment(BaseModel):
    assigned_surveyor_id: str | None = None
    assigned_registrar_id: str | None = None
    assignment_policy: str = "zone+workload+availability+skills+priority"


class ObjectionSummary(BaseModel):
    has_objection: bool = False
    objection_ids: list[str] = []


class InternalData(BaseModel):
    notes: list[str] = []
    registrar_remarks: list[str] = []
    legal_review_completed: bool = False
    visibility: Literal["staff_only"] = "staff_only"


class LandApplicationCreate(BaseModel):
    application_type: ApplicationType
    priority: Priority = Priority.normal
    applicant_ref: ApplicantRef
    parcel_ref: ParcelRef
    description: str = Field(min_length=5)
    tags: list[str] = []
    required_documents: list[DocumentMetadata] = []
    idempotency_key: str | None = None

    @model_validator(mode="after")
    def require_core_docs(self) -> "LandApplicationCreate":
        if not self.required_documents:
            self.required_documents = [
                DocumentMetadata(document_type="ownership_deed", required=True, status="missing"),
                DocumentMetadata(document_type="id_copy", required=True, status="missing"),
            ]
        return self


class LandApplicationUpdate(BaseModel):
    application_type: ApplicationType | None = None
    priority: Priority | None = None
    parcel_ref: ParcelRef | None = None
    description: str | None = Field(default=None, min_length=5)
    tags: list[str] | None = None
    required_documents: list[DocumentMetadata] | None = None
    internal_note: str | None = None


class LandApplication(BaseModel):
    model_config = ConfigDict(use_enum_values=True)

    id: str = Field(default_factory=lambda: uuid4().hex)
    application_id: str
    application_type: ApplicationType
    status: ApplicationStatus = ApplicationStatus.submitted
    priority: Priority = Priority.normal
    applicant_ref: ApplicantRef
    parcel_ref: ParcelRef
    description: str
    tags: list[str] = []
    workflow: Workflow = Field(default_factory=Workflow)
    required_documents: list[DocumentMetadata] = []
    timestamps: Timestamps = Field(default_factory=Timestamps)
    assignment: Assignment = Field(default_factory=Assignment)
    objection: ObjectionSummary = Field(default_factory=ObjectionSummary)
    internal: InternalData = Field(default_factory=InternalData)
    certificate_id: str | None = None
    survey_report_id: str | None = None


class TransitionRequest(BaseModel):
    target_state: ApplicationStatus
    actor_type: Literal["applicant", "staff", "surveyor", "registrar", "system"] = "staff"
    actor_id: str = "staff_demo"
    reason: str | None = None


class HoldRequest(BaseModel):
    reason: str = Field(min_length=3)


class RejectRequest(BaseModel):
    reason: str = Field(min_length=3)


class ApplicantCreate(BaseModel):
    full_name: str = Field(min_length=2)
    applicant_type: ApplicantType
    national_id: str = Field(min_length=4)
    email: EmailStr
    phone: str
    city: str
    neighborhood: str | None = None
    zone_id: str
    preferred_language: Literal["ar", "en"] = "ar"
    preferred_contact: Literal["email", "sms"] = "email"
    notifications: dict[str, bool] = Field(default_factory=lambda: {
        "on_status_change": True,
        "on_missing_documents": True,
        "on_certificate_ready": True,
    })
    privacy_settings: dict[str, bool] = Field(default_factory=lambda: {"share_contact_with_staff": True})


class Applicant(BaseModel):
    id: str = Field(default_factory=lambda: uuid4().hex)
    full_name: str
    applicant_type: ApplicantType
    verification_state: VerificationState = VerificationState.unverified
    identity: dict[str, Any]
    contacts: dict[str, str]
    address: dict[str, str | None]
    preferences: dict[str, Any]
    linked_applications: list[str] = []
    privacy_settings: dict[str, bool]
    created_at: datetime = Field(default_factory=utcnow)


class StaffCreate(BaseModel):
    staff_code: str
    name: str
    role: StaffRole
    department: str
    skills: list[str] = []
    zone_ids: list[str] = []
    active_tasks: int = 0
    max_tasks: int = 10
    email: EmailStr
    phone: str
    active: bool = True


class StaffMember(BaseModel):
    id: str = Field(default_factory=lambda: uuid4().hex)
    staff_code: str
    name: str
    role: StaffRole
    department: str
    skills: list[str]
    coverage: dict[str, Any]
    schedule: dict[str, Any] = Field(default_factory=lambda: {
        "timezone": "Asia/Jerusalem",
        "shifts": [
            {"day": "Mon", "start": "08:00", "end": "16:00"},
            {"day": "Tue", "start": "08:00", "end": "16:00"},
            {"day": "Wed", "start": "08:00", "end": "16:00"},
        ],
        "on_call": False,
    })
    workload: dict[str, int]
    contacts: dict[str, str]
    active: bool = True
    created_at: datetime = Field(default_factory=utcnow)


class SurveyMilestoneRequest(BaseModel):
    milestone: Literal[
        "assigned",
        "visit_scheduled",
        "arrived_on_site",
        "survey_started",
        "survey_completed",
        "report_uploaded",
        "registrar_reviewed",
    ]
    by: str = "surveyor_demo"
    meta: dict[str, Any] = {}


class SurveyTask(BaseModel):
    id: str = Field(default_factory=lambda: uuid4().hex)
    task_id: str
    application_id: str
    parcel_id: str | None
    assigned_surveyor_id: str
    status: str = "assigned"
    milestones: list[dict[str, Any]] = []
    field_notes: list[str] = []
    report_uploaded: bool = False
    created_at: datetime = Field(default_factory=utcnow)


class SurveyReportCreate(BaseModel):
    report_number: str
    file_name: str
    summary: str
    uploaded_by: str


class SurveyorAssignmentRequest(BaseModel):
    surveyor_staff_code: str
    assigned_by: str = "registrar_demo"
    reason: str = Field(min_length=3)


class RegistrarReviewRequest(BaseModel):
    decision: Literal["legal_review_completed", "approved", "rejected", "missing_documents"]
    registrar_id: str
    notes: str = Field(min_length=3)


class CommentCreate(BaseModel):
    author_id: str
    author_type: Literal["applicant", "staff", "surveyor", "registrar"] = "applicant"
    message: str = Field(min_length=2)


class ObjectionCreate(BaseModel):
    submitted_by: str
    reason: str = Field(min_length=3)
    supporting_documents: list[DocumentMetadata] = []

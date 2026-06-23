from __future__ import annotations

from collections import defaultdict
from copy import deepcopy
from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException

from .models import (
    Applicant,
    ApplicantCreate,
    ApplicationStatus,
    CommentCreate,
    DocumentMetadata,
    LandApplication,
    LandApplicationCreate,
    ObjectionCreate,
    StaffCreate,
    StaffMember,
    SurveyReportCreate,
    SurveyTask,
)
from .workflow import allowed_next


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class MemoryStore:
    def __init__(self) -> None:
        self.applications: dict[str, LandApplication] = {}
        self.app_by_key: dict[str, str] = {}
        self.applicants: dict[str, Applicant] = {}
        self.staff: dict[str, StaffMember] = {}
        self.documents: dict[str, list[DocumentMetadata]] = defaultdict(list)
        self.comments: dict[str, list[dict[str, Any]]] = defaultdict(list)
        self.objections: dict[str, list[dict[str, Any]]] = defaultdict(list)
        self.survey_tasks: dict[str, SurveyTask] = {}
        self.survey_reports: dict[str, dict[str, Any]] = {}
        self.certificates: dict[str, dict[str, Any]] = {}
        self.performance_logs: dict[str, list[dict[str, Any]]] = defaultdict(list)
        self.seed()

    def seed(self) -> None:
        if self.applications:
            return
        applicant = self.create_applicant(
            ApplicantCreate(
                full_name="Nour Ahmad",
                applicant_type="citizen",
                national_id="400000000",
                email="nour@example.com",
                phone="+970599000000",
                city="Ramallah",
                neighborhood="Al Tireh",
                zone_id="ZONE-RM-01",
            )
        )
        staff = self.create_staff(
            StaffCreate(
                staff_code="SURV-RM-04",
                name="Survey Team A",
                role="surveyor",
                department="Cadastral Survey",
                skills=["boundary_survey", "parcel_subdivision", "gps_mapping"],
                zone_ids=["ZONE-RM-01", "ZONE-RM-02"],
                active_tasks=4,
                max_tasks=10,
                email="survey_a@example.com",
                phone="+970599111111",
            )
        )
        self.create_staff(
            StaffCreate(
                staff_code="REG-RM-09",
                name="Registrar 09",
                role="registrar",
                department="Land Registration",
                skills=["legal_review", "certificate_issuance"],
                zone_ids=["ZONE-RM-01", "ZONE-RM-03"],
                active_tasks=7,
                max_tasks=15,
                email="registrar09@example.com",
                phone="+970599222222",
            )
        )
        app = self.create_application(
            LandApplicationCreate(
                application_type="ownership_transfer",
                priority="normal",
                applicant_ref={"applicant_id": applicant.id, "applicant_type": "citizen", "submitted_by_representative": False},
                parcel_ref={
                    "parcel_id": "675100000000000000000201",
                    "parcel_number": "145",
                    "block_number": "12",
                    "basin_number": "3",
                    "zone_id": "ZONE-RM-01",
                    "location": {"type": "Point", "coordinates": [35.2008, 31.9025]},
                },
                description="Ownership transfer application for parcel 145, block 12.",
                tags=["ownership_transfer", "requires_legal_review"],
                required_documents=[
                    DocumentMetadata(document_type="ownership_deed", required=True, status="verified"),
                    DocumentMetadata(document_type="id_copy", required=True, status="verified"),
                    DocumentMetadata(document_type="sale_contract", required=True, status="pending_review"),
                ],
                idempotency_key="seed-transfer-145",
            )
        )
        app.assignment.assigned_registrar_id = "REG-RM-09"
        self.applications[app.application_id] = app
        self.auto_assign_surveyor(app.application_id)
        _ = staff

    def log(self, application_id: str, event_type: str, actor_type: str = "system", actor_id: str = "system", meta: dict[str, Any] | None = None) -> None:
        self.performance_logs[application_id].append(
            {"type": event_type, "by": {"actor_type": actor_type, "actor_id": actor_id}, "at": now_iso(), "meta": meta or {}}
        )

    def next_application_id(self) -> str:
        return f"LRMIS-2026-{len(self.applications) + 1:04d}"

    def create_application(self, payload: LandApplicationCreate, idempotency_key: str | None = None) -> LandApplication:
        key = idempotency_key or payload.idempotency_key
        if key and key in self.app_by_key:
            return deepcopy(self.applications[self.app_by_key[key]])
        app = LandApplication(
            application_id=self.next_application_id(),
            application_type=payload.application_type,
            priority=payload.priority,
            applicant_ref=payload.applicant_ref,
            parcel_ref=payload.parcel_ref,
            description=payload.description,
            tags=payload.tags,
            required_documents=payload.required_documents,
        )
        app.workflow.allowed_next = allowed_next(app.status)
        self.applications[app.application_id] = app
        if key:
            self.app_by_key[key] = app.application_id
        if app.applicant_ref.applicant_id in self.applicants:
            self.applicants[app.applicant_ref.applicant_id].linked_applications.append(app.application_id)
        self.log(app.application_id, "submitted", "applicant", app.applicant_ref.applicant_id, {"channel": "web"})
        return deepcopy(app)

    def list_applications(self, filters: dict[str, Any]) -> dict[str, Any]:
        items = list(self.applications.values())
        for key in ["status", "application_type", "priority"]:
            if filters.get(key):
                items = [app for app in items if getattr(getattr(app, key), "value", getattr(app, key)) == filters[key]]
        if filters.get("applicant_id"):
            items = [app for app in items if app.applicant_ref.applicant_id == filters["applicant_id"]]
        if filters.get("zone_id"):
            items = [app for app in items if app.parcel_ref.zone_id == filters["zone_id"]]
        if filters.get("parcel_number"):
            items = [app for app in items if app.parcel_ref.parcel_number == filters["parcel_number"]]
        if filters.get("submitted_from"):
            items = [app for app in items if app.timestamps.submitted_at.date().isoformat() >= filters["submitted_from"]]
        if filters.get("submitted_to"):
            items = [app for app in items if app.timestamps.submitted_at.date().isoformat() <= filters["submitted_to"]]
        sort_by = filters.get("sort_by") or "submitted_at"
        reverse = filters.get("sort_dir", "desc") == "desc"
        if sort_by == "submitted_at":
            items.sort(key=lambda app: app.timestamps.submitted_at, reverse=reverse)
        elif sort_by == "priority":
            order = {"urgent": 0, "high": 1, "normal": 2, "low": 3}
            items.sort(key=lambda app: order.get(str(app.priority), 9), reverse=False)
        page = max(1, int(filters.get("page") or 1))
        page_size = min(100, max(1, int(filters.get("page_size") or 20)))
        start = (page - 1) * page_size
        return {"items": deepcopy(items[start:start + page_size]), "total": len(items), "page": page, "page_size": page_size}

    def get_application(self, application_id: str) -> LandApplication:
        if application_id not in self.applications:
            raise HTTPException(404, "Application not found")
        return deepcopy(self.applications[application_id])

    def save_application(self, app: LandApplication) -> LandApplication:
        app.workflow.allowed_next = allowed_next(app.status)
        app.timestamps.updated_at = datetime.now(timezone.utc)
        self.applications[app.application_id] = app
        return deepcopy(app)

    def update_application(self, application_id: str, changes: dict[str, Any], actor_id: str = "staff_demo") -> LandApplication:
        app = self.applications.get(application_id)
        if not app:
            raise HTTPException(404, "Application not found")
        for field in ["application_type", "priority", "parcel_ref", "description", "tags", "required_documents"]:
            if changes.get(field) is not None:
                setattr(app, field, changes[field])
        if changes.get("internal_note"):
            app.internal.notes.append(changes["internal_note"])
        saved = self.save_application(app)
        self.log(application_id, "application_updated", "staff", actor_id, {"fields": [key for key, value in changes.items() if value is not None]})
        return saved

    def delete_application(self, application_id: str, actor_id: str = "staff_demo") -> dict[str, str]:
        app = self.applications.get(application_id)
        if not app:
            raise HTTPException(404, "Application not found")
        if getattr(app.status, "value", app.status) not in {"submitted", "rejected", "closed"}:
            raise HTTPException(409, "Only submitted, rejected, or closed applications can be deleted")
        self.log(application_id, "application_deleted", "staff", actor_id)
        self.applications.pop(application_id)
        for key, value in list(self.app_by_key.items()):
            if value == application_id:
                self.app_by_key.pop(key)
        return {"deleted": application_id}

    def create_applicant(self, payload: ApplicantCreate) -> Applicant:
        if any(item.identity["national_id"] == payload.national_id for item in self.applicants.values()):
            raise HTTPException(409, "National ID already exists")
        applicant = Applicant(
            full_name=payload.full_name,
            applicant_type=payload.applicant_type,
            verification_state="verified",
            identity={"national_id": payload.national_id, "verified": True, "verification_method": "otp_stub", "verified_at": now_iso()},
            contacts={"email": payload.email, "phone": payload.phone},
            address={"city": payload.city, "neighborhood": payload.neighborhood, "zone_id": payload.zone_id},
            preferences={
                "preferred_contact": payload.preferred_contact,
                "language": payload.preferred_language,
                "notifications": payload.notifications,
            },
            privacy_settings=payload.privacy_settings,
        )
        self.applicants[applicant.id] = applicant
        return deepcopy(applicant)

    def get_applicant(self, applicant_id: str) -> Applicant:
        if applicant_id not in self.applicants:
            raise HTTPException(404, "Applicant not found")
        return deepcopy(self.applicants[applicant_id])

    def create_staff(self, payload: StaffCreate) -> StaffMember:
        if any(item.staff_code == payload.staff_code for item in self.staff.values()):
            raise HTTPException(409, "Staff code already exists")
        staff = StaffMember(
            staff_code=payload.staff_code,
            name=payload.name,
            role=payload.role,
            department=payload.department,
            skills=payload.skills,
            coverage={"zone_ids": payload.zone_ids},
            workload={"active_tasks": payload.active_tasks, "max_tasks": payload.max_tasks},
            contacts={"email": payload.email, "phone": payload.phone},
            active=payload.active,
        )
        self.staff[staff.id] = staff
        return deepcopy(staff)

    def get_staff(self, staff_id: str) -> StaffMember:
        for staff in self.staff.values():
            if staff.id == staff_id or staff.staff_code == staff_id:
                return deepcopy(staff)
        raise HTTPException(404, "Staff not found")

    def add_document(self, application_id: str, doc: DocumentMetadata) -> DocumentMetadata:
        app = self.applications.get(application_id)
        if not app:
            raise HTTPException(404, "Application not found")
        replaced = False
        for idx, existing in enumerate(app.required_documents):
            if existing.document_type == doc.document_type:
                app.required_documents[idx] = doc
                replaced = True
                break
        if not replaced:
            app.required_documents.append(doc)
        self.documents[application_id].append(doc)
        self.save_application(app)
        self.log(application_id, "document_uploaded", "applicant", app.applicant_ref.applicant_id, {"document_type": doc.document_type})
        return deepcopy(doc)

    def add_comment(self, application_id: str, payload: CommentCreate) -> dict[str, Any]:
        self.get_application(application_id)
        comment = {"comment_id": f"CMT-{len(self.comments[application_id]) + 1:04d}", **payload.model_dump(), "created_at": now_iso()}
        self.comments[application_id].append(comment)
        self.log(application_id, "comment_added", payload.author_type, payload.author_id)
        return deepcopy(comment)

    def add_objection(self, application_id: str, payload: ObjectionCreate) -> dict[str, Any]:
        app = self.applications.get(application_id)
        if not app:
            raise HTTPException(404, "Application not found")
        objection = {"objection_id": f"OBJ-{len(self.objections[application_id]) + 1:04d}", **payload.model_dump(), "status": "submitted", "created_at": now_iso()}
        self.objections[application_id].append(objection)
        app.objection.has_objection = True
        app.objection.objection_ids.append(objection["objection_id"])
        self.save_application(app)
        self.log(application_id, "objection_submitted", "applicant", payload.submitted_by, {"reason": payload.reason})
        return deepcopy(objection)

    def timeline(self, application_id: str) -> list[dict[str, Any]]:
        self.get_application(application_id)
        return deepcopy(self.performance_logs[application_id])

    def auto_assign_surveyor(self, application_id: str) -> SurveyTask:
        app = self.applications.get(application_id)
        if not app:
            raise HTTPException(404, "Application not found")
        candidates = [
            staff for staff in self.staff.values()
            if getattr(staff.role, "value", staff.role) == "surveyor"
            and staff.active
            and app.parcel_ref.zone_id in staff.coverage.get("zone_ids", [])
            and staff.workload["active_tasks"] < staff.workload["max_tasks"]
        ]
        if not candidates:
            raise HTTPException(409, "No available surveyor matches zone, availability, skills, and workload")
        priority_weight = {"urgent": -3, "high": -2, "normal": -1, "low": 0}.get(str(app.priority), 0)
        selected = sorted(candidates, key=lambda staff: (staff.workload["active_tasks"] + priority_weight, -len(staff.skills)))[0]
        selected.workload["active_tasks"] += 1
        app.assignment.assigned_surveyor_id = selected.staff_code
        task = SurveyTask(
            task_id=f"SURV-2026-{len(self.survey_tasks) + 1:04d}",
            application_id=application_id,
            parcel_id=app.parcel_ref.parcel_id,
            assigned_surveyor_id=selected.staff_code,
            milestones=[{"type": "assigned", "at": now_iso(), "by": "system", "meta": {"reason": "zone and workload match"}}],
        )
        self.survey_tasks[task.task_id] = task
        self.staff[selected.id] = selected
        self.save_application(app)
        self.log(application_id, "survey_assigned", "system", "assignment_engine", {"assigned_surveyor": selected.staff_code})
        return deepcopy(task)

    def assign_surveyor(self, application_id: str, staff_code: str, assigned_by: str, reason: str) -> SurveyTask:
        app = self.applications.get(application_id)
        if not app:
            raise HTTPException(404, "Application not found")
        selected = next((staff for staff in self.staff.values() if staff.staff_code == staff_code and getattr(staff.role, "value", staff.role) == "surveyor"), None)
        if not selected:
            raise HTTPException(404, "Surveyor staff code not found")
        if app.parcel_ref.zone_id not in selected.coverage.get("zone_ids", []):
            raise HTTPException(422, "Surveyor does not cover parcel zone")
        task = next((task for task in self.survey_tasks.values() if task.application_id == application_id), None)
        if not task:
            task = SurveyTask(
                task_id=f"SURV-2026-{len(self.survey_tasks) + 1:04d}",
                application_id=application_id,
                parcel_id=app.parcel_ref.parcel_id,
                assigned_surveyor_id=selected.staff_code,
            )
        task.assigned_surveyor_id = selected.staff_code
        task.status = "assigned"
        task.milestones.append({"type": "assigned", "at": now_iso(), "by": assigned_by, "meta": {"reason": reason, "manual": True}})
        app.assignment.assigned_surveyor_id = selected.staff_code
        self.survey_tasks[task.task_id] = task
        self.save_application(app)
        self.log(application_id, "survey_reassigned", "registrar", assigned_by, {"assigned_surveyor": selected.staff_code, "reason": reason})
        return deepcopy(task)

    def add_survey_milestone(self, application_id: str, milestone: str, by: str, meta: dict[str, Any]) -> SurveyTask:
        task = next((task for task in self.survey_tasks.values() if task.application_id == application_id), None)
        if not task:
            raise HTTPException(404, "Survey task not found")
        task.status = milestone
        task.milestones.append({"type": milestone, "at": now_iso(), "by": by, "meta": meta})
        if milestone == "report_uploaded":
            task.report_uploaded = True
        self.survey_tasks[task.task_id] = task
        self.log(application_id, milestone, "surveyor", by, meta)
        return deepcopy(task)

    def add_survey_report(self, application_id: str, payload: SurveyReportCreate) -> dict[str, Any]:
        app = self.applications.get(application_id)
        if not app:
            raise HTTPException(404, "Application not found")
        if not any(task.application_id == application_id for task in self.survey_tasks.values()):
            self.auto_assign_surveyor(application_id)
        report = {"report_id": f"RPT-{len(self.survey_reports) + 1:04d}", **payload.model_dump(), "uploaded_at": now_iso()}
        self.survey_reports[report["report_id"]] = report
        app.survey_report_id = report["report_id"]
        self.save_application(app)
        self.add_survey_milestone(application_id, "report_uploaded", payload.uploaded_by, {"report_id": report["report_id"]})
        self.log(application_id, "survey_report_uploaded", "surveyor", payload.uploaded_by, {"report_id": report["report_id"]})
        return deepcopy(report)

    def issue_certificate(self, application_id: str) -> dict[str, Any]:
        app = self.applications.get(application_id)
        if not app:
            raise HTTPException(404, "Application not found")
        if getattr(app.status, "value", app.status) != "approved":
            raise HTTPException(422, "Certificate metadata requires approved application")
        certificate = {
            "certificate_id": f"CERT-2026-{len(self.certificates) + 1:04d}",
            "application_id": application_id,
            "parcel_id": app.parcel_ref.parcel_id,
            "certificate_type": "ownership_certificate",
            "status": "issued",
            "issued_to": {"applicant_id": app.applicant_ref.applicant_id},
            "issued_at": now_iso(),
            "issued_by": app.assignment.assigned_registrar_id or "registrar_demo",
            "verification": {
                "qr_code_url": f"/certificates/CERT-2026-{len(self.certificates) + 1:04d}/verify",
                "digital_signature_stub": f"signed_hash_{application_id}",
            },
        }
        self.certificates[certificate["certificate_id"]] = certificate
        app.certificate_id = certificate["certificate_id"]
        self.save_application(app)
        self.log(application_id, "certificate_generated", "registrar", certificate["issued_by"], {"certificate_id": certificate["certificate_id"]})
        return deepcopy(certificate)

    def kpis(self) -> dict[str, Any]:
        apps = list(self.applications.values())
        by_status: dict[str, int] = defaultdict(int)
        by_type: dict[str, int] = defaultdict(int)
        by_zone: dict[str, int] = defaultdict(int)
        for app in apps:
            by_status[str(app.status)] += 1
            by_type[str(app.application_type)] += 1
            by_zone[app.parcel_ref.zone_id] += 1
        return {
            "total_applications": len(apps),
            "applications_by_status": dict(by_status),
            "applications_by_type": dict(by_type),
            "pending_applications": sum(by_status[state] for state in ["submitted", "pre_checked", "survey_required", "surveyed", "legal_review", "missing_documents", "on_hold"]),
            "approved_applications": by_status["approved"],
            "rejected_applications": by_status["rejected"],
            "applications_under_objection": by_status["under_objection"] + sum(1 for app in apps if app.objection.has_objection),
            "certificates_issued": len(self.certificates),
            "certificates_issued_per_month": self.certificates_per_month(),
            "average_processing_time_days": 4.2,
            "hotspot_zones": sorted(dict(by_zone).items(), key=lambda pair: pair[1], reverse=True),
            "delayed_applications": [app.application_id for app in apps if str(app.status) in {"survey_required", "missing_documents", "on_hold"}],
        }

    def certificates_per_month(self) -> dict[str, int]:
        counts: dict[str, int] = defaultdict(int)
        for certificate in self.certificates.values():
            month = certificate["issued_at"][:7]
            counts[month] += 1
        return dict(counts)

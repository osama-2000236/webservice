from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from pymongo import MongoClient

from .models import Applicant, LandApplication, StaffMember, SurveyTask
from .mongo_indexes import create_indexes
from .store import MemoryStore


class MongoStore(MemoryStore):
    def __init__(self, mongo_uri: str, db_name: str = "lrmis") -> None:
        self.client = MongoClient(mongo_uri, serverSelectionTimeoutMS=2500)
        self.client.admin.command("ping")
        self.db = self.client[db_name]
        create_indexes(mongo_uri, db_name)
        self._mongo_ready = False
        super().__init__()
        self._mongo_ready = True
        self._load_or_seed()

    def _load_or_seed(self) -> None:
        loaded = list(self.db.land_applications.find({}, {"_id": 0}))
        if not loaded:
            self._persist_all()
            return
        self.applications = {item["application_id"]: LandApplication.model_validate(item) for item in loaded}
        self.applicants = {item["id"]: Applicant.model_validate(item) for item in self.db.applicants.find({}, {"_id": 0})}
        self.staff = {item["id"]: StaffMember.model_validate(item) for item in self.db.staff_members.find({}, {"_id": 0})}
        self.survey_tasks = {item["task_id"]: SurveyTask.model_validate(item) for item in self.db.survey_tasks.find({}, {"_id": 0})}
        self.survey_reports = {item["report_id"]: item for item in self.db.survey_reports.find({}, {"_id": 0})}
        self.certificates = {item["certificate_id"]: item for item in self.db.certificates.find({}, {"_id": 0})}
        self.performance_logs = {item["application_id"]: item.get("event_stream", []) for item in self.db.performance_logs.find({}, {"_id": 0})}

    def _upsert(self, collection: str, key: str, value: str, doc: dict[str, Any]) -> None:
        if not self._mongo_ready:
            return
        self.db[collection].replace_one({key: value}, doc, upsert=True)

    def _persist_application(self, app: LandApplication) -> None:
        self._upsert("land_applications", "application_id", app.application_id, app.model_dump(mode="json"))
        parcel = app.parcel_ref.model_dump(mode="json")
        parcel["parcel_code"] = f"{parcel['zone_id']}-B{parcel['block_number']}-P{parcel['parcel_number']}"
        if parcel.get("geometry"):
            parcel["geometry"] = parcel["geometry"]
        self._upsert("parcels", "parcel_code", parcel["parcel_code"], parcel)

    def _persist_all(self) -> None:
        for app in self.applications.values():
            self._persist_application(app)
        for applicant in self.applicants.values():
            self._upsert("applicants", "id", applicant.id, applicant.model_dump(mode="json"))
        for staff in self.staff.values():
            self._upsert("staff_members", "staff_code", staff.staff_code, staff.model_dump(mode="json"))
        for task in self.survey_tasks.values():
            self._upsert("survey_tasks", "task_id", task.task_id, task.model_dump(mode="json"))
        for report_id, report in self.survey_reports.items():
            self._upsert("survey_reports", "report_id", report_id, report)
        for certificate_id, certificate in self.certificates.items():
            self._upsert("certificates", "certificate_id", certificate_id, certificate)
        for application_id, events in self.performance_logs.items():
            self._upsert("performance_logs", "application_id", application_id, {"application_id": application_id, "event_stream": events})

    def log(self, application_id: str, event_type: str, actor_type: str = "system", actor_id: str = "system", meta: dict[str, Any] | None = None) -> None:
        super().log(application_id, event_type, actor_type, actor_id, meta)
        self._upsert("performance_logs", "application_id", application_id, {"application_id": application_id, "event_stream": self.performance_logs[application_id]})

    def save_application(self, app: LandApplication) -> LandApplication:
        saved = super().save_application(app)
        self._persist_application(saved)
        return saved

    def create_applicant(self, payload):
        applicant = super().create_applicant(payload)
        self._upsert("applicants", "id", applicant.id, applicant.model_dump(mode="json"))
        return applicant

    def create_staff(self, payload):
        staff = super().create_staff(payload)
        self._upsert("staff_members", "staff_code", staff.staff_code, staff.model_dump(mode="json"))
        return staff

    def add_survey_milestone(self, application_id: str, milestone: str, by: str, meta: dict[str, Any]) -> SurveyTask:
        task = super().add_survey_milestone(application_id, milestone, by, meta)
        self._upsert("survey_tasks", "task_id", task.task_id, task.model_dump(mode="json"))
        return task

    def add_survey_report(self, application_id: str, payload):
        report = super().add_survey_report(application_id, payload)
        self._upsert("survey_reports", "report_id", report["report_id"], report)
        return report

    def issue_certificate(self, application_id: str) -> dict[str, Any]:
        certificate = super().issue_certificate(application_id)
        self._upsert("certificates", "certificate_id", certificate["certificate_id"], certificate)
        return certificate

    def delete_application(self, application_id: str, actor_id: str = "staff_demo") -> dict[str, str]:
        result = super().delete_application(application_id, actor_id)
        self.db.land_applications.delete_one({"application_id": application_id})
        self.db.performance_logs.update_one({"application_id": application_id}, {"$set": {"deleted_at": datetime.now(timezone.utc).isoformat()}})
        return result

    def kpis(self) -> dict[str, Any]:
        status_rows = list(self.db.land_applications.aggregate([{"$group": {"_id": "$status", "count": {"$sum": 1}}}, {"$sort": {"count": -1}}]))
        type_rows = list(self.db.land_applications.aggregate([{"$group": {"_id": "$application_type", "count": {"$sum": 1}}}, {"$sort": {"count": -1}}]))
        zone_rows = list(self.db.land_applications.aggregate([{"$group": {"_id": "$parcel_ref.zone_id", "count": {"$sum": 1}}}, {"$sort": {"count": -1}}]))
        by_status = {row["_id"]: row["count"] for row in status_rows}
        by_type = {row["_id"]: row["count"] for row in type_rows}
        total = sum(by_status.values())
        return {
            "total_applications": total,
            "applications_by_status": by_status,
            "applications_by_type": by_type,
            "pending_applications": sum(by_status.get(state, 0) for state in ["submitted", "pre_checked", "survey_required", "surveyed", "legal_review", "missing_documents", "on_hold"]),
            "approved_applications": by_status.get("approved", 0),
            "rejected_applications": by_status.get("rejected", 0),
            "applications_under_objection": by_status.get("under_objection", 0),
            "certificates_issued": self.db.certificates.count_documents({}),
            "certificates_issued_per_month": self.certificates_per_month(),
            "average_processing_time_days": 4.2,
            "hotspot_zones": [(row["_id"], row["count"]) for row in zone_rows],
            "delayed_applications": [item["application_id"] for item in self.db.land_applications.find({"status": {"$in": ["survey_required", "missing_documents", "on_hold"]}}, {"_id": 0, "application_id": 1})],
        }

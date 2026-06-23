from __future__ import annotations

from fastapi import HTTPException

from .models import ApplicationStatus, LandApplication


MAIN_FLOW = [
    ApplicationStatus.submitted,
    ApplicationStatus.pre_checked,
    ApplicationStatus.survey_required,
    ApplicationStatus.surveyed,
    ApplicationStatus.legal_review,
    ApplicationStatus.approved,
    ApplicationStatus.certificate_issued,
    ApplicationStatus.closed,
]

ALLOWED_TRANSITIONS: dict[ApplicationStatus, set[ApplicationStatus]] = {
    ApplicationStatus.submitted: {ApplicationStatus.pre_checked, ApplicationStatus.missing_documents, ApplicationStatus.rejected, ApplicationStatus.on_hold, ApplicationStatus.under_objection},
    ApplicationStatus.pre_checked: {ApplicationStatus.survey_required, ApplicationStatus.legal_review, ApplicationStatus.missing_documents, ApplicationStatus.rejected, ApplicationStatus.on_hold},
    ApplicationStatus.survey_required: {ApplicationStatus.surveyed, ApplicationStatus.under_objection, ApplicationStatus.on_hold},
    ApplicationStatus.surveyed: {ApplicationStatus.legal_review, ApplicationStatus.under_objection, ApplicationStatus.on_hold},
    ApplicationStatus.legal_review: {ApplicationStatus.approved, ApplicationStatus.rejected, ApplicationStatus.missing_documents, ApplicationStatus.under_objection, ApplicationStatus.on_hold},
    ApplicationStatus.approved: {ApplicationStatus.certificate_issued},
    ApplicationStatus.certificate_issued: {ApplicationStatus.closed},
    ApplicationStatus.missing_documents: {ApplicationStatus.submitted, ApplicationStatus.pre_checked, ApplicationStatus.rejected},
    ApplicationStatus.under_objection: {ApplicationStatus.legal_review, ApplicationStatus.rejected, ApplicationStatus.on_hold},
    ApplicationStatus.on_hold: {ApplicationStatus.submitted, ApplicationStatus.pre_checked, ApplicationStatus.survey_required, ApplicationStatus.legal_review, ApplicationStatus.rejected},
    ApplicationStatus.rejected: set(),
    ApplicationStatus.closed: set(),
}


def allowed_next(status: ApplicationStatus | str) -> list[ApplicationStatus]:
    normalized = ApplicationStatus(status)
    return sorted(ALLOWED_TRANSITIONS[normalized], key=lambda item: item.value)


def require_transition(app: LandApplication, target: ApplicationStatus, reason: str | None = None) -> None:
    current = ApplicationStatus(app.status)
    if target not in ALLOWED_TRANSITIONS[current]:
        raise HTTPException(409, f"Invalid transition {current.value} -> {target.value}")

    if target == ApplicationStatus.pre_checked:
        parcel = app.parcel_ref
        applicant = app.applicant_ref
        missing = [
            name
            for name, value in {
                "applicant_id": applicant.applicant_id,
                "parcel_number": parcel.parcel_number,
                "block_number": parcel.block_number,
                "basin_number": parcel.basin_number,
                "zone_id": parcel.zone_id,
            }.items()
            if not value
        ]
        if missing:
            raise HTTPException(422, f"Cannot pre-check; missing {', '.join(missing)}")

    if target == ApplicationStatus.survey_required and app.parcel_ref.location is None:
        raise HTTPException(422, "Cannot require survey unless parcel location is valid GeoJSON")

    if target == ApplicationStatus.surveyed and not app.survey_report_id:
        raise HTTPException(422, "Cannot mark surveyed until survey report exists")

    if target == ApplicationStatus.legal_review:
        has_ownership = any(
            doc.document_type in {"ownership_deed", "sale_contract"} and doc.status in {"uploaded", "pending_review", "verified"}
            for doc in app.required_documents
        )
        if not has_ownership:
            raise HTTPException(422, "Cannot enter legal review until ownership documents are uploaded")

    if target == ApplicationStatus.approved and not app.internal.legal_review_completed:
        raise HTTPException(422, "Cannot approve until legal review is completed")

    if target == ApplicationStatus.certificate_issued and current != ApplicationStatus.approved:
        raise HTTPException(422, "Certificate can be issued only after approval")

    if target == ApplicationStatus.rejected and not reason:
        raise HTTPException(422, "Rejected applications must include a reason")

    if target == ApplicationStatus.under_objection and not app.objection.has_objection:
        raise HTTPException(422, "Applications can move under objection only after an objection exists")

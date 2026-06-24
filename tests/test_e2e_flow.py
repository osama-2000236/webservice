from fastapi.testclient import TestClient
import os
import tempfile

from backend.app.main import app

client = TestClient(app)

def test_full_application_lifecycle_e2e():
    # 1. Create applicant
    applicant_resp = client.post(
        "/applicants/",
        json={
            "full_name": "E2E Flow Tester",
            "applicant_type": "citizen",
            "national_id": "444555666",
            "email": "e2eflow@example.com",
            "phone": "+970599111111",
            "city": "Ramallah",
            "neighborhood": "Al Tireh",
            "zone_id": "ZONE-RM-01",
        },
    )
    assert applicant_resp.status_code == 201, applicant_resp.text
    applicant_id = applicant_resp.json()["id"]

    # 2. Create application (ownership transfer)
    app_resp = client.post(
        "/applications/",
        json={
            "application_type": "ownership_transfer",
            "priority": "high",
            "applicant_ref": {
                "applicant_id": applicant_id,
                "applicant_type": "citizen",
                "submitted_by_representative": False,
            },
            "parcel_ref": {
                "parcel_number": "777",
                "block_number": "8",
                "basin_number": "1",
                "zone_id": "ZONE-RM-01",
                "location": {"type": "Point", "coordinates": [35.2008, 31.9025]},
            },
            "description": "End-to-end flow test application",
            "required_documents": [
                {"document_type": "ownership_deed", "required": True, "status": "missing"},
                {"document_type": "id_copy", "required": True, "status": "missing"},
            ],
        },
    )
    assert app_resp.status_code == 201, app_resp.text
    application_id = app_resp.json()["application_id"]
    assert app_resp.json()["status"] == "submitted"

    # 3. Upload required documents (ownership_deed and id_copy)
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as deed_file:
        deed_file.write(b"%PDF deed content")
        deed_path = deed_file.name
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as id_file:
        id_file.write(b"%PDF id content")
        id_path = id_file.name
    try:
        # Upload deed
        with open(deed_path, "rb") as f:
            resp = client.post(
                f"/applications/{application_id}/documents",
                files={"file": ("deed.pdf", f, "application/pdf")},
                data={"document_type": "ownership_deed", "required": "true"},
            )
        assert resp.status_code == 200, resp.text
        deed_doc = resp.json()
        assert deed_doc["status"] == "uploaded"
        deed_doc_id = deed_doc["document_id"]

        # Upload id copy
        with open(id_path, "rb") as f:
            resp = client.post(
                f"/applications/{application_id}/documents",
                files={"file": ("id.pdf", f, "application/pdf")},
                data={"document_type": "id_copy", "required": "true"},
            )
        assert resp.status_code == 200, resp.text
        id_doc = resp.json()
        assert id_doc["status"] == "uploaded"
        id_doc_id = id_doc["document_id"]
    finally:
        if os.path.exists(deed_path):
            os.unlink(deed_path)
        if os.path.exists(id_path):
            os.unlink(id_path)

    # 4. Transition to pre_checked (requires applicant and parcel info complete)
    resp = client.patch(
        f"/applications/{application_id}/transition",
        json={"target_state": "pre_checked", "actor_type": "staff", "actor_id": "REG-RM-09"},
    )
    assert resp.status_code == 200, resp.text
    assert resp.json()["status"] == "pre_checked"

    # 5. Transition to survey_required (requires parcel location valid)
    resp = client.patch(
        f"/applications/{application_id}/transition",
        json={"target_state": "survey_required", "actor_type": "system", "actor_id": "system"},
    )
    assert resp.status_code == 200, resp.text
    assert resp.json()["status"] == "survey_required"
    # Should have auto-assigned surveyor SURV-RM-04
    assert resp.json()["assignment"]["assigned_surveyor_id"] == "SURV-RM-04"

    # 6. Upload survey report file (as document)
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as sr_file:
        sr_file.write(b"%PDF survey report content")
        sr_path = sr_file.name
    try:
        with open(sr_path, "rb") as f:
            resp = client.post(
                f"/applications/{application_id}/documents",
                files={"file": ("survey_report.pdf", f, "application/pdf")},
                data={"document_type": "survey_report", "required": "true"},
            )
        assert resp.status_code == 200, resp.text
        sr_doc = resp.json()
        assert sr_doc["status"] == "uploaded"
        survey_report_doc_id = sr_doc["document_id"]
    finally:
        if os.path.exists(sr_path):
            os.unlink(sr_path)

    # 7. Register survey report metadata (triggered after upload)
    resp = client.post(
        f"/applications/{application_id}/survey-report",
        json={
            "report_number": "SR-2026-001",
            "file_name": "survey_report.pdf",
            "summary": "Survey report of parcel boundaries",
            "uploaded_by": "SURV-RM-04",
        },
        headers={"X-Staff-Token": os.getenv("STAFF_API_TOKEN", "test-staff-token")},
    )
    assert resp.status_code == 200, resp.text
    survey_report_id = resp.json()["report_id"]
    # Verify application now has survey_report_id set
    app_detail = client.get(f"/applications/{application_id}").json()
    assert app_detail["survey_report_id"] == survey_report_id

    # 8. Transition to surveyed (requires survey report)
    resp = client.patch(
        f"/applications/{application_id}/transition",
        json={"target_state": "surveyed", "actor_type": "surveyor", "actor_id": "SURV-RM-04"},
    )
    assert resp.status_code == 200, resp.text
    assert resp.json()["status"] == "surveyed"

    # 9. Transition to legal_review (requires survey completion)
    resp = client.patch(
        f"/applications/{application_id}/transition",
        json={"target_state": "legal_review", "actor_type": "staff", "actor_id": "REG-RM-09"},
    )
    assert resp.status_code == 200, resp.text
    assert resp.json()["status"] == "legal_review"

    # 10. Mark legal review completed
    resp = client.patch(
        f"/applications/{application_id}/registrar-review",
        json={"decision": "legal_review_completed", "registrar_id": "REG-RM-09", "notes": "Legal review completed"},
        headers={"X-Staff-Token": os.getenv("STAFF_API_TOKEN", "test-staff-token")},
    )
    assert resp.status_code == 200, resp.text
    assert resp.json()["status"] == "legal_review"  # status remains legal_review until approval

    # 11. Registrar review (approved) after legal review completed
    resp = client.patch(
        f"/applications/{application_id}/registrar-review",
        json={"decision": "approved", "registrar_id": "REG-RM-09", "notes": "All documents verified"},
        headers={"X-Staff-Token": os.getenv("STAFF_API_TOKEN", "test-staff-token")},
    )
    assert resp.status_code == 200, resp.text
    assert resp.json()["status"] == "approved"

    # 12. Issue certificate
    resp = client.post(f"/applications/{application_id}/certificate")
    assert resp.status_code == 200, resp.text
    assert resp.json()["certificate_id"] is not None
    certificate_id = resp.json()["certificate_id"]

    # 13. Transition to certificate_issued
    resp = client.patch(
        f"/applications/{application_id}/transition",
        json={"target_state": "certificate_issued", "actor_type": "staff", "actor_id": "REG-RM-09"},
    )
    assert resp.status_code == 200, resp.text
    assert resp.json()["status"] == "certificate_issued"

    # 14. Transition to closed
    resp = client.patch(
        f"/applications/{application_id}/transition",
        json={"target_state": "closed", "actor_type": "staff", "actor_id": "REG-RM-09"},
    )
    assert resp.status_code == 200, resp.text
    assert resp.json()["status"] == "closed"

if __name__ == "__main__":
    test_full_application_lifecycle_e2e()
    print("End-to-end flow test passed")
from fastapi.testclient import TestClient

from backend.app.main import app


client = TestClient(app)


def application_payload(idempotency_key: str = "test-key-1"):
    applicant = client.post(
        "/applicants/",
        json={
            "full_name": "Leen Saleh",
            "applicant_type": "lawyer",
            "national_id": f"NID-{idempotency_key}",
            "email": "leen@example.com",
            "phone": "+970599333333",
            "city": "Ramallah",
            "neighborhood": "Al Tireh",
            "zone_id": "ZONE-RM-01",
        },
    )
    assert applicant.status_code == 201
    applicant_id = applicant.json()["id"]
    return {
        "application_type": "ownership_transfer",
        "priority": "high",
        "applicant_ref": {"applicant_id": applicant_id, "applicant_type": "lawyer", "submitted_by_representative": True},
        "parcel_ref": {
            "parcel_number": "200",
            "block_number": "12",
            "basin_number": "3",
            "zone_id": "ZONE-RM-01",
            "location": {"type": "Point", "coordinates": [35.201, 31.902]},
        },
        "description": "Ownership transfer for test parcel.",
        "required_documents": [
            {"document_type": "ownership_deed", "required": True, "status": "uploaded"},
            {"document_type": "id_copy", "required": True, "status": "verified"},
        ],
        "idempotency_key": idempotency_key,
    }


def test_health_and_list_seed_data():
    assert client.get("/health").json()["status"] == "ok"
    response = client.get("/applications/")
    assert response.status_code == 200
    assert response.json()["total"] >= 1


def test_create_application_idempotency():
    payload = application_payload("idem-create")
    first = client.post("/applications/", json=payload, headers={"Idempotency-Key": "idem-create"})
    second = client.post("/applications/", json=payload, headers={"Idempotency-Key": "idem-create"})
    assert first.status_code == 201
    assert second.status_code == 201
    assert first.json()["application_id"] == second.json()["application_id"]


def test_update_delete_and_filtered_list():
    payload = application_payload("crud-filter")
    created = client.post("/applications/", json=payload, headers={"Idempotency-Key": "crud-filter"})
    app_id = created.json()["application_id"]
    updated = client.put(
        f"/applications/{app_id}",
        json={"priority": "urgent", "internal_note": "Manual pre-check note."},
        headers={"X-Actor-Id": "REG-RM-09"},
    )
    assert updated.status_code == 200
    assert updated.json()["priority"] == "urgent"
    filtered = client.get("/applications/", params={"applicant_id": payload["applicant_ref"]["applicant_id"], "priority": "urgent"})
    assert filtered.status_code == 200
    assert any(item["application_id"] == app_id for item in filtered.json()["items"])
    deleted = client.delete(f"/applications/{app_id}", headers={"X-Actor-Id": "REG-RM-09"})
    assert deleted.status_code == 200
    assert client.get(f"/applications/{app_id}").status_code == 404


def test_workflow_blocks_survey_without_report_then_allows_after_report():
    created = client.post("/applications/", json=application_payload("flow-report")).json()
    app_id = created["application_id"]
    assert client.patch(f"/applications/{app_id}/transition", json={"target_state": "pre_checked"}).status_code == 200
    assert client.patch(f"/applications/{app_id}/transition", json={"target_state": "survey_required"}).status_code == 200
    blocked = client.patch(f"/applications/{app_id}/transition", json={"target_state": "surveyed"})
    assert blocked.status_code == 422
    report = client.post(
        f"/applications/{app_id}/survey-report",
        json={"report_number": "SR-1", "file_name": "survey.pdf", "summary": "Boundary verified.", "uploaded_by": "SURV-RM-04"},
    )
    assert report.status_code == 200
    surveyed = client.patch(f"/applications/{app_id}/transition", json={"target_state": "surveyed"})
    assert surveyed.status_code == 200


def test_legal_review_approval_certificate_and_close():
    created = client.post("/applications/", json=application_payload("flow-approve")).json()
    app_id = created["application_id"]
    for state in ["pre_checked", "survey_required"]:
        assert client.patch(f"/applications/{app_id}/transition", json={"target_state": state}).status_code == 200
    client.post(
        f"/applications/{app_id}/survey-report",
        json={"report_number": "SR-2", "file_name": "survey.pdf", "summary": "Complete.", "uploaded_by": "SURV-RM-04"},
    )
    assert client.patch(f"/applications/{app_id}/transition", json={"target_state": "surveyed"}).status_code == 200
    assert client.patch(f"/applications/{app_id}/transition", json={"target_state": "legal_review"}).status_code == 200
    blocked = client.patch(f"/applications/{app_id}/transition", json={"target_state": "approved"})
    assert blocked.status_code == 422
    review = client.patch(
        f"/applications/{app_id}/registrar-review",
        json={"decision": "legal_review_completed", "registrar_id": "REG-RM-09", "notes": "Documents accepted."},
    )
    assert review.status_code == 200
    assert client.patch(f"/applications/{app_id}/transition", json={"target_state": "approved"}).status_code == 200
    cert = client.post(f"/applications/{app_id}/certificate")
    assert cert.status_code == 200
    assert cert.json()["certificate_id"].startswith("CERT-2026-")
    assert client.patch(f"/applications/{app_id}/transition", json={"target_state": "certificate_issued"}).status_code == 200
    assert client.patch(f"/applications/{app_id}/transition", json={"target_state": "closed"}).status_code == 200


def test_objection_rule_and_timeline():
    created = client.post("/applications/", json=application_payload("objection")).json()
    app_id = created["application_id"]
    blocked = client.patch(f"/applications/{app_id}/transition", json={"target_state": "under_objection"})
    assert blocked.status_code == 422
    objection = client.post(f"/applications/{app_id}/objections", json={"submitted_by": "neighbor-1", "reason": "Boundary overlap"})
    assert objection.status_code == 200
    client.patch(f"/applications/{app_id}/transition", json={"target_state": "pre_checked"})
    client.patch(f"/applications/{app_id}/transition", json={"target_state": "survey_required"})
    transition = client.patch(f"/applications/{app_id}/transition", json={"target_state": "under_objection"})
    assert transition.status_code == 200
    timeline = client.get(f"/applications/{app_id}/timeline").json()
    assert any(event["type"] == "objection_submitted" for event in timeline)


def test_analytics_and_geofeeds():
    kpis = client.get("/analytics/kpis")
    assert kpis.status_code == 200
    assert "total_applications" in kpis.json()
    parcels = client.get("/analytics/geofeeds/parcels")
    assert parcels.status_code == 200
    assert parcels.json()["type"] == "FeatureCollection"
    csv_report = client.get("/analytics/reports/applications.csv")
    assert csv_report.status_code == 200
    assert "application_id,status" in csv_report.text

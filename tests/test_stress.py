import pytest
from fastapi.testclient import TestClient

from backend.app.main import app

client = TestClient(app)

def test_create_many_applications():
    """Stress test: create many applications to ensure system handles load."""
    # Create a single applicant to reuse
    applicant_resp = client.post(
        "/applicants/",
        json={
            "full_name": "Stress Tester",
            "applicant_type": "citizen",
            "national_id": "111222333",
            "email": "stress@example.com",
            "phone": "+111222333",
            "city": "Stress City",
            "neighborhood": "Stress NB",
            "zone_id": "ZONE-RM-01",
        },
    )
    assert applicant_resp.status_code == 201
    applicant_id = applicant_resp.json()["id"]

    # Create 50 applications (adjust number as needed)
    num_applications = 50
    created_ids = []
    for i in range(num_applications):
        resp = client.post(
            "/applications/",
            json={
                "application_type": "ownership_transfer",
                "priority": "normal",
                "applicant_ref": {
                    "applicant_id": applicant_id,
                    "applicant_type": "citizen",
                    "submitted_by_representative": False,
                },
                "parcel_ref": {
                    "parcel_number": str(1000 + i),
                    "block_number": "1",
                    "basin_number": "1",
                    "zone_id": "ZONE-RM-01",
                    "location": {"type": "Point", "coordinates": [35.2 + i*0.0001, 31.9 + i*0.0001]},
                },
                "description": f"Stress test application {i}",
                "required_documents": [
                    {"document_type": "ownership_deed", "required": True, "status": "missing"},
                    {"document_type": "id_copy", "required": True, "status": "missing"},
                ],
            },
        )
        assert resp.status_code == 201, f"Failed on iteration {i}: {resp.text}"
        created_ids.append(resp.json()["application_id"])

    # Verify we can list them (with pagination)
    list_resp = client.get("/applications/", params={"page": 1, "page_size": 100})
    assert list_resp.status_code == 200
    data = list_resp.json()
    assert data["total"] >= num_applications  # at least the ones we created (plus seed data)
    # Optionally verify that all our created IDs appear in the list
    returned_ids = {item["application_id"] for item in data["items"]}
    for aid in created_ids:
        assert aid in returned_ids, f"Application {aid} not found in list"

    # Clean up? Not necessary for test isolation as DB is in-memory and reset per test run? Actually MemoryStore persists across tests within same process.
    # We'll delete each application to keep state clean for other tests.
    for aid in created_ids:
        del_resp = client.delete(f"/applications/{aid}", headers={"X-Actor-Id": "REG-RM-09"})
        assert del_resp.status_code == 200, f"Failed to delete {aid}: {del_resp.text}"

if __name__ == "__main__":
    test_create_many_applications()
    print("Stress test passed")
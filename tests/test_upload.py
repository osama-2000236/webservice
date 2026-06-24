from fastapi.testclient import TestClient
import os
import tempfile

from backend.app.main import app

client = TestClient(app)

def test_document_upload_and_retrieval():
    # Create an applicant
    applicant_resp = client.post(
        "/applicants/",
        json={
            "full_name": "Test User",
            "applicant_type": "citizen",
            "national_id": "999888777",
            "email": "test@example.com",
            "phone": "+1234567890",
            "city": "Test City",
            "neighborhood": "Test Neighborhood",
            "zone_id": "ZONE-RM-01",
        },
    )
    assert applicant_resp.status_code == 201
    applicant_id = applicant_resp.json()["id"]

    # Create an application for the applicant
    app_resp = client.post(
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
                "parcel_number": "123",
                "block_number": "1",
                "basin_number": "1",
                "zone_id": "ZONE-RM-01",
                "location": {"type": "Point", "coordinates": [35.2, 31.9]},
            },
            "description": "Test application for document upload",
            "required_documents": [
                {"document_type": "ownership_deed", "required": True, "status": "missing"},
                {"document_type": "id_copy", "required": True, "status": "missing"},
            ],
        },
    )
    assert app_resp.status_code == 201
    application_id = app_resp.json()["application_id"]

    # Prepare a dummy file to upload
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
        tmp.write(b"%PDF-1.4 test file")
        tmp_path = tmp.name

    try:
        with open(tmp_path, "rb") as f:
            upload_resp = client.post(
                f"/applications/{application_id}/documents",
                files={"file": ("test.pdf", f, "application/pdf")},
                data={"document_type": "ownership_deed", "required": "true", "notes": "Test document"},
            )
        # Expect 200 OK with document metadata
        assert upload_resp.status_code == 200, upload_resp.text
        data = upload_resp.json()
        assert data["document_type"] == "ownership_deed"
        assert data["filename"] == "test.pdf"
        assert data["file_path"] is not None
        assert data["file_size"] > 0
        assert data["content_type"] == "application/pdf"
        document_id = data["document_id"]

        # Retrieve the document via GET /documents/{file_id}
        get_resp = client.get(f"/documents/{document_id}")
        assert get_resp.status_code == 200, get_resp.text
        # Check that the content matches what we uploaded
        assert get_resp.content == b"%PDF-1.4 test file"
        # Check headers
        assert get_resp.headers["content-type"] == "application/pdf"
        # The filename may be set in content-disposition
        assert "filename=\"test.pdf\"" in get_resp.headers.get("content-disposition", "")
    finally:
        # Clean up temp file
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)
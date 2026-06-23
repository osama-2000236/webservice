# Land Registration Management Information System (LRMIS)

COMP4382 final project implementation for a workflow-driven, geo-enabled land registration platform.

## Features

- FastAPI backend with Pydantic validation and Swagger/OpenAPI documentation.
- PyMongo integration with an automatic in-memory fallback for local testing.
- Land application CRUD, filtering, pagination, sorting, idempotent creation, audit timeline, and strict workflow transitions.
- Applicant profiles, document metadata, comments, objections, and notification preference fields.
- Staff, registrar, surveyor assignment, survey milestones, survey report metadata, and registrar decisions.
- Analytics KPIs, CSV/PDF reports, GeoJSON feeds, OpenStreetMap/Leaflet map, and parcel/status visualization.
- React frontend with applicant portal, staff console, surveyor interface, map, analytics, and certificate screens.

## Backend Setup

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

OpenAPI:

- http://127.0.0.1:8000/docs
- http://127.0.0.1:8000/openapi.json

## Frontend Setup

```powershell
pnpm install
pnpm dev
```

Frontend:

- http://127.0.0.1:5173

## Environment Variables

```env
MONGO_URI=mongodb://localhost:27017
MONGO_DB=lrmis
STAFF_API_TOKEN=change-me
APP_ENV=development
```

If `MONGO_URI` is not set, the backend runs with seeded in-memory data for repeatable demos and tests.

## MongoDB Collections

- `land_applications`
- `parcels`
- `applicants`
- `application_documents`
- `objections`
- `staff_members`
- `survey_tasks`
- `survey_reports`
- `performance_logs`
- `certificates`

## MongoDB Indexes

Defined in `backend/app/mongo_indexes.py`:

- `land_applications.application_id` unique
- `land_applications.status`
- `land_applications.application_type`
- `land_applications.parcel_ref.parcel_number`
- `land_applications.parcel_ref.zone_id`
- `land_applications.timestamps.submitted_at`
- `parcels.parcel_code` unique
- `parcels.geometry` 2dsphere
- `parcels.zone_id`
- `applicants.identity.national_id` unique
- `staff_members.staff_code` unique
- `survey_tasks.application_id`
- `certificates.certificate_id` unique
- `performance_logs.application_id`

## Sample Users

- Applicant: Nour Ahmad, citizen, `nour@example.com`, zone `ZONE-RM-01`
- Surveyor: Survey Team A, `SURV-RM-04`, zones `ZONE-RM-01`, `ZONE-RM-02`
- Registrar: Registrar 09, `REG-RM-09`, zones `ZONE-RM-01`, `ZONE-RM-03`

## Main Endpoints

- `POST /applications/`
- `GET /applications/`
- `GET /applications/{application_id}`
- `PUT /applications/{application_id}`
- `DELETE /applications/{application_id}`
- `PATCH /applications/{application_id}/transition`
- `POST /applications/{application_id}/hold`
- `POST /applications/{application_id}/reject`
- `POST /applications/{application_id}/certificate`
- `POST /applicants/`
- `GET /applicants/{applicant_id}`
- `GET /applicants/{applicant_id}/applications`
- `POST /applications/{application_id}/documents`
- `POST /applications/{application_id}/comments`
- `POST /applications/{application_id}/objections`
- `GET /applications/{application_id}/timeline`
- `POST /staff/`
- `GET /staff/{staff_id}`
- `POST /applications/{application_id}/auto-assign-surveyor`
- `PATCH /applications/{application_id}/assign-surveyor`
- `PATCH /applications/{application_id}/survey-milestone`
- `POST /applications/{application_id}/survey-report`
- `PATCH /applications/{application_id}/registrar-review`
- `GET /analytics/kpis`
- `GET /analytics/applications-by-status`
- `GET /analytics/applications-by-zone`
- `GET /analytics/processing-time`
- `GET /analytics/surveyors`
- `GET /analytics/registrars`
- `GET /analytics/geofeeds/parcels`
- `GET /analytics/geofeeds/pending-heatmap`
- `GET /analytics/reports/applications.csv`
- `GET /analytics/reports/summary.pdf`

## Example Requests

```bash
curl -X POST http://127.0.0.1:8000/applications/ \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: demo-transfer-145" \
  -d '{"application_type":"ownership_transfer","priority":"normal","applicant_ref":{"applicant_id":"demo","applicant_type":"citizen","submitted_by_representative":false},"parcel_ref":{"parcel_number":"145","block_number":"12","basin_number":"3","zone_id":"ZONE-RM-01","location":{"type":"Point","coordinates":[35.2008,31.9025]}},"description":"Ownership transfer application for parcel 145, block 12.","required_documents":[{"document_type":"ownership_deed","required":true,"status":"uploaded"},{"document_type":"id_copy","required":true,"status":"uploaded"}]}'
```

```bash
curl -X PATCH http://127.0.0.1:8000/applications/LRMIS-2026-0001/transition \
  -H "Content-Type: application/json" \
  -d '{"target_state":"pre_checked","actor_type":"staff","actor_id":"REG-RM-09"}'
```

## Postman

Import `postman_collection.json` for ready API requests. Swagger/OpenAPI is also available at `/docs`.

## Tests

```powershell
pytest
pnpm test
pnpm build
```

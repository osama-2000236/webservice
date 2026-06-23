const BASE = "/api";

async function call<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(BASE + path, {
      headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
      ...init,
    });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "";
    return ct.includes("application/json") ? ((await res.json()) as T) : ((await res.text()) as unknown as T);
  } catch {
    return null;
  }
}

export function getJSON<T>(path: string): Promise<T | null> {
  return call<T>(path);
}

export function listApplications(params: Record<string, string | number | undefined> = {}) {
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "all" && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join("&");
  return call<{ items: unknown[]; total: number; page: number; page_size: number }>(`/applications/${q ? "?" + q : ""}`);
}

export function getTimeline(applicationId: string) {
  return call<unknown[]>(`/applications/${applicationId}/timeline`);
}

export function getKpis() {
  return call<Record<string, unknown>>("/analytics/kpis");
}

export function getParcelGeofeed() {
  return call<{ type: string; features: unknown[] }>("/analytics/geofeeds/parcels");
}

export function getPendingHeatmap() {
  return call<{ type: string; features: unknown[] }>("/analytics/geofeeds/pending-heatmap");
}

export function createApplication(idempotencyKey = `web-${Date.now()}`) {
  return call("/applications/", {
    method: "POST",
    headers: { "Idempotency-Key": idempotencyKey },
    body: JSON.stringify({
      application_type: "ownership_transfer",
      priority: "normal",
      applicant_ref: { applicant_id: "demo", applicant_type: "citizen", submitted_by_representative: false },
      parcel_ref: {
        parcel_number: "145",
        block_number: "12",
        basin_number: "3",
        zone_id: "ZONE-RM-01",
        location: { type: "Point", coordinates: [35.2008, 31.9025] },
      },
      description: "Ownership transfer application submitted from the LRMIS portal wizard.",
      required_documents: [
        { document_type: "ownership_deed", required: true, status: "uploaded" },
        { document_type: "id_copy", required: true, status: "uploaded" },
        { document_type: "site_plan", required: true, status: "uploaded" },
      ],
    }),
  });
}

export function reportUrl(kind: "csv" | "pdf"): string {
  return kind === "csv" ? `${BASE}/analytics/reports/applications.csv` : `${BASE}/analytics/reports/summary.pdf`;
}

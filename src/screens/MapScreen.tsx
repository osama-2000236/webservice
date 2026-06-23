import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import * as L from "leaflet";
import { css } from "../lib/css";
import { APPS } from "../lib/data";
import { selectedParcelData, st, toneStyle } from "../lib/decorate";
import { getParcelGeofeed } from "../lib/api";

const CENTER: [number, number] = [31.9025, 35.2008];

function localParcelGeo() {
  return {
    type: "FeatureCollection" as const,
    features: APPS.map((a, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const lng = CENTER[1] - 0.006 + col * 0.0045;
      const lat = CENTER[0] + 0.004 - row * 0.0045;
      const d = 0.0016;
      return {
        type: "Feature" as const,
        properties: { application_id: a.id, parcel_number: a.parcel.n, zone_id: a.parcel.zone, status: a.status },
        geometry: {
          type: "Polygon" as const,
          coordinates: [[[lng - d, lat - d], [lng + d, lat - d], [lng + d, lat + d], [lng - d, lat + d], [lng - d, lat - d]]],
        },
      };
    }),
  };
}

export function MapScreen() {
  const navigate = useNavigate();
  const mapEl = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const heatRef = useRef<L.LayerGroup | null>(null);
  const [selected, setSelected] = useState("145");
  const [heatmap, setHeatmap] = useState(false);
  const sp = selectedParcelData(selected);

  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    let cancelled = false;
    let map: L.Map;
    try {
      map = L.map(mapEl.current, { center: CENTER, zoom: 15, zoomControl: true, attributionControl: true });
      mapRef.current = map;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap",
      }).addTo(map);
    } catch {
      return;
    }

    const render = (fc: ReturnType<typeof localParcelGeo>) => {
      if (cancelled) return;
      L.geoJSON(fc as unknown as GeoJSON.GeoJsonObject, {
        style: (feat) => {
          const status = String(feat?.properties?.status || "submitted");
          const { c } = toneStyle(st(status).tone);
          const on = feat?.properties?.parcel_number === selected;
          return { color: c, weight: on ? 3 : 1.5, fillColor: c, fillOpacity: on ? 0.5 : 0.28 };
        },
        onEachFeature: (feat, layer) => {
          const p = feat.properties || {};
          layer.bindTooltip(`قطعة ${p.parcel_number} · ${st(String(p.status)).ar}`, { direction: "top" });
          layer.on("click", () => setSelected(String(p.parcel_number)));
        },
      }).addTo(map);
    };

    getParcelGeofeed().then((fc) => {
      if (cancelled) return;
      if (fc && Array.isArray(fc.features) && fc.features.length) render(fc as ReturnType<typeof localParcelGeo>);
      else render(localParcelGeo());
    });

    return () => {
      cancelled = true;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (heatmap) {
      const group = L.layerGroup();
      APPS.filter((a) => !["closed", "rejected", "certificate_issued"].includes(a.status)).forEach((a, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const lng = CENTER[1] - 0.006 + col * 0.0045;
        const lat = CENTER[0] + 0.004 - row * 0.0045;
        L.circleMarker([lat, lng], { radius: 26, color: "transparent", fillColor: "var(--accent-600)", fillOpacity: 0.18 }).addTo(group);
      });
      group.addTo(map);
      heatRef.current = group;
    } else if (heatRef.current) {
      heatRef.current.remove();
      heatRef.current = null;
    }
  }, [heatmap]);

  return (
    <div className="lr-screen" style={css("display:grid; grid-template-columns:1fr 320px; gap:20px; align-items:start;")}>
      <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
        <div style={css("padding:14px 18px; border-bottom:1px solid var(--line-soft); display:flex; align-items:center; justify-content:space-between; gap:12px;")}>
          <div style={css("display:flex; align-items:center; gap:8px;")}>
            <span style={css("font-size:13px; font-weight:600;")}>قطع رام الله</span>
            <span className="mono" style={css("font-size:10.5px; color:var(--ink-subtle); background:var(--surface-subtle); padding:3px 8px; border-radius:9999px;")}>OpenStreetMap · Leaflet</span>
          </div>
          <label style={css("display:flex; align-items:center; gap:8px; font-size:12.5px; font-weight:600; color:var(--ink-muted); cursor:pointer;")}><input type="checkbox" checked={heatmap} onChange={(e) => setHeatmap(e.target.checked)} style={css("accent-color:var(--accent-600); width:16px; height:16px;")} />خريطة حرارية للمعلّقة</label>
        </div>
        <div style={css("position:relative;")}>
          <div ref={mapEl} style={{ width: "100%", aspectRatio: "16 / 11", background: "#eef0e8" }} />
          <div style={css("position:absolute; top:12px; inset-inline-end:12px; z-index:500; background:rgba(255,255,255,.92); border:1px solid var(--line-soft); border-radius:var(--radius-md); padding:11px 13px; box-shadow:var(--shadow-card);")}>
            <div style={css("font-size:11px; font-weight:600; color:var(--ink-subtle); margin-bottom:8px;")}>دليل الحالة</div>
            <div style={css("display:flex; flex-direction:column; gap:6px;")}>
              <LegendRow color="var(--success)" label="معتمد / صدر السند" />
              <LegendRow color="var(--info)" label="قيد المعالجة" />
              <LegendRow color="var(--warning)" label="بحاجة مساحة" />
              <LegendRow color="var(--danger)" label="اعتراض / مرفوض" />
            </div>
          </div>
        </div>
        <div style={css("padding:12px 18px; display:flex; gap:8px; flex-wrap:wrap; border-top:1px solid var(--line-soft);")}>
          <span style={css("font-size:11.5px; color:var(--ink-subtle); font-weight:600; align-self:center;")}>الأحياء:</span>
          <span className="mono" style={css("font-size:11.5px; padding:5px 11px; border-radius:9999px; background:var(--brand-50); color:var(--brand-700); font-weight:600;")}>الطيرة · 3</span>
          <span className="mono" style={css("font-size:11.5px; padding:5px 11px; border-radius:9999px; background:var(--surface-subtle); color:var(--ink-muted); font-weight:600;")}>الماصيون · 2</span>
          <span className="mono" style={css("font-size:11.5px; padding:5px 11px; border-radius:9999px; background:var(--surface-subtle); color:var(--ink-muted); font-weight:600;")}>عين مصباح · 3</span>
        </div>
      </div>
      <div style={css("display:flex; flex-direction:column; gap:20px; position:sticky; top:96px;")}>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
          <div style={css("height:80px; background:linear-gradient(120deg, var(--brand-600), var(--brand-400)); position:relative;")}>
            <span style={css("position:absolute; bottom:10px; inset-inline-start:14px; color:#fff; font-size:13px; font-weight:600;")}>القطعة المحدّدة</span>
            <span className="mono" style={css("position:absolute; top:12px; inset-inline-end:14px; color:rgba(255,255,255,.85); font-size:11px;")}>{sp.zoneCode}</span>
          </div>
          <div style={css("padding:18px 20px;")}>
            <div style={css("display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;")}>
              <div className="mono" style={css("font-size:24px; font-weight:600;")}>قطعة {sp.n}</div>
              <span style={css(sp.badgeStyle)}>{sp.status}</span>
            </div>
            <div style={css("display:flex; flex-direction:column; gap:11px;")}>
              <Row label="الحوض / البلوك" value={`${sp.basin} / ${sp.block}`} mono />
              <Row label="الحي" value={sp.zone} />
              <Row label="الاستعمال / المساحة" value={`${sp.use} · ${sp.area} م²`} />
              <Row label="الإحداثيات" value={sp.coords} mono />
              <Row label="الطلب المرتبط" value={sp.appId} mono />
            </div>
            <button className="lr-press" onClick={() => navigate("/staff/applications/" + sp.appId)} style={css("width:100%; height:40px; margin-top:16px; border-radius:var(--radius-md); border:1px solid var(--brand-600); background:var(--brand-600); color:#fff; font-size:13px; font-weight:600; cursor:pointer;")}>فتح ملف المعاملة</button>
          </div>
        </div>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:18px 20px;")}>
          <h3 style={css("margin:0 0 6px; font-size:13.5px; font-weight:600;")}>تغذية GeoJSON</h3>
          <p style={css("margin:0; font-family:var(--font-body); font-size:11.5px; color:var(--ink-muted); line-height:1.55;")}>تُحمّل القطع من <span className="mono" style={css("color:var(--ink);")}>/analytics/geofeeds/parcels</span> والخريطة الحرارية من <span className="mono" style={css("color:var(--ink);")}>/pending-heatmap</span>.</p>
        </div>
      </div>
    </div>
  );
}

function LegendRow({ color, label }: { color: string; label: string }) {
  return (
    <div style={css("display:flex; align-items:center; gap:7px;")}>
      <span style={css(`width:11px; height:11px; border-radius:3px; background:${color};`)} />
      <span style={css("font-size:11.5px;")}>{label}</span>
    </div>
  );
}

function Row({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div style={css("display:flex; justify-content:space-between;")}>
      <span style={css("font-size:12.5px; color:var(--ink-muted);")}>{label}</span>
      <span className={mono ? "mono" : undefined} style={css("font-size:12.5px; font-weight:600;")}>{value}</span>
    </div>
  );
}

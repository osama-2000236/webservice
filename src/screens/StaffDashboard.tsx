import { useNavigate } from "react-router-dom";
import { KpiCard } from "../components/primitives";
import { css } from "../lib/css";
import { APPS } from "../lib/data";
import { decorate, delayed, hotspots, kpiStaff } from "../lib/decorate";

export function StaffDashboard() {
  const navigate = useNavigate();
  const kpis = kpiStaff();
  const reviewApps = APPS.filter((a) => ["legal_review", "approved", "under_objection"].includes(a.status)).map(decorate);
  const delayedApps = delayed().map(decorate);
  const open = (id: string) => navigate("/staff/applications/" + id);

  return (
    <div className="lr-screen">
      <div style={css("display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:20px;")}>
        {kpis.map((k) => <KpiCard key={k.label} kpi={k} />)}
      </div>
      <div style={css("display:grid; grid-template-columns:1.5fr 1fr; gap:20px; align-items:start;")}>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
          <div style={css("padding:16px 20px; border-bottom:1px solid var(--line-soft); display:flex; align-items:center; justify-content:space-between;")}>
            <h2 style={css("margin:0; font-size:16px; font-weight:600;")}>طابور العمل — تتطلب إجراءً</h2>
            <span className="lr-link mono" onClick={() => navigate("/staff/applications")} style={css("font-size:12px; color:var(--brand-700); font-weight:600;")}>إدارة الطلبات ←</span>
          </div>
          {reviewApps.map((a) => (
            <div key={a.id} className="lr-rowh" onClick={() => open(a.id)} style={css("padding:15px 20px; border-bottom:1px solid var(--line-soft); cursor:pointer; display:flex; align-items:center; gap:14px;")}>
              <span style={css("width:40px; height:40px; flex-shrink:0; border-radius:var(--radius-md); background:var(--surface-subtle); display:inline-flex; align-items:center; justify-content:center; font-weight:600; font-size:13px; color:var(--ink-muted);")}>{a.id.slice(-2)}</span>
              <div style={css("flex:1; min-width:0;")}>
                <div style={css("display:flex; align-items:center; gap:9px;")}><span style={css("font-size:14px; font-weight:600;")}>{a.typeAr}</span><span style={css(a.badgeStyle)}>{a.statusAr}</span></div>
                <div className="mono" style={css("font-size:11px; color:var(--ink-subtle); margin-top:4px;")}>{a.id} · {a.applicant.name} · قطعة {a.parcel.n}</div>
              </div>
              <span style={css(`font-size:11.5px; font-weight:600; color:${a.prioColor};`)}>{a.prioAr}</span>
            </div>
          ))}
        </div>
        <div style={css("display:flex; flex-direction:column; gap:20px;")}>
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:18px 20px;")}>
            <h3 style={css("margin:0 0 14px; font-size:14px; font-weight:600;")}>مناطق الضغط</h3>
            <div style={css("display:flex; flex-direction:column; gap:12px;")}>
              {hotspots().map((h) => (
                <div key={h.code} style={css("display:flex; align-items:center; gap:12px;")}>
                  <span style={css("width:34px; height:34px; border-radius:var(--radius-md); background:var(--surface-subtle); color:var(--brand-700); display:inline-flex; align-items:center; justify-content:center;")}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21c-4-5-7-8-7-11a7 7 0 0 1 14 0c0 3-3 6-7 11z" /><circle cx="12" cy="10" r="2.4" /></svg></span>
                  <div style={css("flex:1;")}><div style={css("font-size:13px; font-weight:600;")}>{h.zone}</div><div className="mono" style={css("font-size:10.5px; color:var(--ink-subtle);")}>{h.code}</div></div>
                  <span className="mono" style={css("font-size:15px; font-weight:600;")}>{h.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:18px 20px;")}>
            <div style={css("display:flex; align-items:center; gap:8px; margin-bottom:14px;")}><span style={css("color:var(--danger);")}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg></span><h3 style={css("margin:0; font-size:14px; font-weight:600;")}>طلبات متأخرة (SLA)</h3></div>
            <div style={css("display:flex; flex-direction:column; gap:10px;")}>
              {delayedApps.map((a) => (
                <div key={a.id} className="lr-rowh" onClick={() => open(a.id)} style={css("display:flex; align-items:center; justify-content:space-between; padding:9px 11px; border-radius:var(--radius-md); cursor:pointer; border:1px solid var(--line-soft);")}>
                  <div><div className="mono" style={css("font-size:11.5px; font-weight:600;")}>{a.id}</div><div style={css("font-size:12px; color:var(--ink-muted); margin-top:2px;")}>{a.typeAr}</div></div>
                  <span style={css(a.badgeStyle)}>{a.statusAr}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

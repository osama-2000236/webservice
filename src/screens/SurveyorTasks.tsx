import { useNavigate } from "react-router-dom";
import { css } from "../lib/css";
import { APPS } from "../lib/data";
import { decorate } from "../lib/decorate";

export function SurveyorTasks() {
  const navigate = useNavigate();
  const tasks = APPS.filter((a) => a.surveyor === "SURV-RM-04" && ["survey_required", "surveyed"].includes(a.status)).map(decorate);

  return (
    <div className="lr-screen">
      <div style={css("display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:22px;")}>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:18px;")}><div className="mono" style={css("font-size:28px; font-weight:600;")}>3</div><div style={css("font-size:13px; color:var(--ink-muted); margin-top:4px;")}>مهام نشطة</div></div>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:18px;")}><div className="mono" style={css("font-size:28px; font-weight:600; color:var(--warning);")}>1</div><div style={css("font-size:13px; color:var(--ink-muted); margin-top:4px;")}>مستحقة هذا الأسبوع</div></div>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:18px;")}><div style={css("font-size:13px; color:var(--ink-muted);")}>نطاق التغطية</div><div style={css("font-size:15px; font-weight:600; margin-top:6px;")}>الطيرة · الماصيون</div><div className="mono" style={css("font-size:10.5px; color:var(--ink-subtle); margin-top:2px;")}>ZONE-RM-01 · ZONE-RM-02</div></div>
      </div>
      <div style={css("display:flex; flex-direction:column; gap:16px;")}>
        {tasks.map((a) => (
          <div key={a.id} style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden; display:flex;")}>
            <div style={css("width:160px; flex-shrink:0; background:var(--surface-subtle); position:relative; border-inline-end:1px solid var(--line-soft);")}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%", display: "block" }}>
                <defs><pattern id={`g${a.parcel.n}`} width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="rgba(26,26,23,.07)" strokeWidth="1" /></pattern></defs>
                <rect width="100" height="100" fill={`url(#g${a.parcel.n})`} />
                <polygon points="28,28 70,22 78,64 34,74" fill="var(--brand-300)" fillOpacity="0.4" stroke="var(--brand-600)" strokeWidth="1.5" />
                <circle cx="52" cy="48" r="3.5" fill="var(--accent-600)" />
              </svg>
              <span className="mono" style={css("position:absolute; top:8px; inset-inline-start:8px; font-size:10px; background:rgba(255,255,255,.85); padding:2px 7px; border-radius:9999px; font-weight:600;")}>قطعة {a.parcel.n}</span>
            </div>
            <div style={css("flex:1; padding:18px 22px; display:flex; align-items:center; gap:20px;")}>
              <div style={css("flex:1;")}>
                <div style={css("display:flex; align-items:center; gap:10px;")}><span style={css("font-size:15px; font-weight:600;")}>{a.typeAr}</span><span style={css(a.badgeStyle)}>{a.statusAr}</span></div>
                <div style={css("font-family:var(--font-body); font-size:13px; color:var(--ink-muted); margin-top:6px; line-height:1.5;")}>حوض {a.parcel.basin} · بلوك {a.parcel.block} · {a.zoneAr} · مساحة تقديرية <span className="mono">{a.parcel.area}</span> م²</div>
                <div style={css("display:flex; gap:18px; margin-top:12px;")}>
                  <div><span style={css("font-family:var(--font-body); font-size:11px; color:var(--ink-subtle);")}>الاستحقاق</span><div style={css(`font-size:12.5px; font-weight:600; color:${a.prioColor};`)}>{a.dueAr}</div></div>
                  <div><span style={css("font-family:var(--font-body); font-size:11px; color:var(--ink-subtle);")}>المُقدِّم</span><div style={css("font-size:12.5px; font-weight:600;")}>{a.applicant.name}</div></div>
                  <div><span style={css("font-family:var(--font-body); font-size:11px; color:var(--ink-subtle);")}>الطلب</span><div className="mono" style={css("font-size:12px; font-weight:600;")}>{a.id}</div></div>
                </div>
              </div>
              <button className="lr-press" onClick={() => navigate("/survey/" + a.id)} style={css("height:42px; padding:0 20px; border-radius:var(--radius-md); border:1px solid var(--brand-600); background:var(--brand-600); color:#fff; font-size:13.5px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:8px; flex-shrink:0;")}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21c-4-5-7-8-7-11a7 7 0 0 1 14 0c0 3-3 6-7 11z" /><circle cx="12" cy="10" r="2.4" /></svg>بدء المساحة</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

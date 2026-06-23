import { useNavigate, useParams } from "react-router-dom";
import { css } from "../lib/css";
import { byId } from "../lib/data";
import { decorate } from "../lib/decorate";

const BOUNDARY = [
  ["P1", "31.90251", "35.20081"],
  ["P2", "31.90258", "35.20142"],
  ["P3", "31.90211", "35.20149"],
  ["P4", "31.90205", "35.20088"],
];

export function SurveyorExecute() {
  const navigate = useNavigate();
  const { id } = useParams();
  const task = decorate(byId(id));

  return (
    <div className="lr-screen">
      <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:18px 24px; margin-bottom:20px; display:flex; align-items:center; justify-content:space-between;")}>
        <div><div style={css("display:flex; align-items:center; gap:10px;")}><h2 style={css("margin:0; font-size:18px; font-weight:600;")}>مساحة قطعة {task.parcel.n}</h2><span style={css(task.badgeStyle)}>{task.statusAr}</span></div><div className="mono" style={css("font-size:12px; color:var(--ink-subtle); margin-top:5px;")}>{task.id} · {task.typeAr} · {task.zoneAr}</div></div>
        <div style={css("display:flex; align-items:center; gap:10px;")}><span className="mono" style={css("font-size:11.5px; color:var(--brand-700); background:var(--brand-50); padding:6px 12px; border-radius:9999px; font-weight:600;")}>المساح SURV-RM-04</span></div>
      </div>
      <div style={css("display:grid; grid-template-columns:1.4fr 1fr; gap:20px; align-items:start;")}>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
          <div style={css("padding:15px 20px; border-bottom:1px solid var(--line-soft); display:flex; align-items:center; justify-content:space-between;")}><h3 style={css("margin:0; font-size:14px; font-weight:600;")}>رفع الحدود الميداني</h3><span className="mono" style={css("font-size:11px; color:var(--ink-subtle);")}>GeoJSON · Polygon</span></div>
          <div style={css("position:relative; aspect-ratio:16/10; background:var(--surface-subtle);")}>
            <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: "100%", display: "block" }}>
              <defs><pattern id="surv-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="rgba(26,26,23,.06)" strokeWidth="1" /></pattern></defs>
              <rect width="160" height="100" fill="url(#surv-grid)" />
              <polygon points="44,26 116,20 124,72 52,80" fill="var(--brand-300)" fillOpacity="0.32" stroke="var(--brand-600)" strokeWidth="1.6" />
              <g fill="var(--accent-600)" stroke="#fff" strokeWidth="1.4">
                <circle cx="44" cy="26" r="4" /><circle cx="116" cy="20" r="4" /><circle cx="124" cy="72" r="4" /><circle cx="52" cy="80" r="4" />
              </g>
              <g fontFamily="IBM Plex Mono" fontSize="6" fill="var(--ink)"><text x="36" y="22">P1</text><text x="118" y="16">P2</text><text x="126" y="78">P3</text><text x="42" y="86">P4</text></g>
            </svg>
            <div style={css("position:absolute; bottom:12px; inset-inline-start:12px; display:flex; gap:8px;")}>
              <button className="lr-press" style={css("height:34px; padding:0 14px; border-radius:var(--radius-md); border:none; background:var(--brand-600); color:#fff; font-size:12.5px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:6px;")}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14" /></svg>إضافة نقطة GPS</button>
              <button className="lr-hover lr-press" style={css("height:34px; padding:0 14px; border-radius:var(--radius-md); border:1px solid var(--line-hard); background:var(--surface); font-size:12.5px; font-weight:600; cursor:pointer;")}>إغلاق المضلّع</button>
            </div>
          </div>
          <div style={css("padding:16px 20px;")}>
            <div style={css("display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;")}><span style={css("font-size:13px; font-weight:600;")}>نقاط الحدود</span><span style={css("font-family:var(--font-body); font-size:12px; color:var(--ink-muted);")}>4 نقاط · مضلّع مغلق</span></div>
            <div style={css("border:1px solid var(--line-soft); border-radius:var(--radius-md); overflow:hidden;")}>
              <div style={css("display:grid; grid-template-columns:50px 1fr 1fr; background:var(--surface-muted); padding:8px 12px; font-size:11px; color:var(--ink-subtle); font-weight:600;")}><span>النقطة</span><span>خط العرض</span><span>خط الطول</span></div>
              {BOUNDARY.map(([p, lat, lng]) => (
                <div key={p} className="mono" style={css("display:grid; grid-template-columns:50px 1fr 1fr; padding:9px 12px; font-size:11.5px; border-top:1px solid var(--line-soft);")}><span style={css("font-weight:600;")}>{p}</span><span>{lat}</span><span>{lng}</span></div>
              ))}
            </div>
          </div>
        </div>
        <div style={css("display:flex; flex-direction:column; gap:20px;")}>
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px;")}>
            <h3 style={css("margin:0 0 14px; font-size:14px; font-weight:600;")}>القياسات</h3>
            <div style={css("display:grid; grid-template-columns:1fr 1fr; gap:14px;")}>
              <div style={css("padding:14px; background:var(--surface-subtle); border-radius:var(--radius-md);")}><div style={css("font-family:var(--font-body); font-size:11.5px; color:var(--ink-muted);")}>المساحة المحسوبة</div><div className="mono" style={css("font-size:22px; font-weight:600; margin-top:4px;")}>478</div><div style={css("font-size:11px; color:var(--ink-subtle);")}>م² (تقدير الطلب {task.parcel.area})</div></div>
              <div style={css("padding:14px; background:var(--surface-subtle); border-radius:var(--radius-md);")}><div style={css("font-family:var(--font-body); font-size:11.5px; color:var(--ink-muted);")}>المحيط</div><div className="mono" style={css("font-size:22px; font-weight:600; margin-top:4px;")}>88.6</div><div style={css("font-size:11px; color:var(--ink-subtle);")}>متر طولي</div></div>
            </div>
          </div>
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px;")}>
            <h3 style={css("margin:0 0 14px; font-size:14px; font-weight:600;")}>مراحل المهمة</h3>
            <div style={css("display:flex; flex-direction:column; gap:10px;")}>
              <Milestone label="جدولة الزيارة الميدانية" state="done" />
              <Milestone label="رفع نقاط الحدود (GPS)" state="done" />
              <Milestone label="احتساب المساحة والمطابقة" state="active" />
              <Milestone label="رفع التقرير النهائي" state="todo" />
            </div>
          </div>
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px;")}>
            <h3 style={css("margin:0 0 14px; font-size:14px; font-weight:600;")}>تقرير المساحة</h3>
            <textarea placeholder="ملاحظات الزيارة الميدانية، التعديات، الحدود الطبيعية…" style={css("width:100%; min-height:70px; padding:11px 13px; border:1px solid var(--line-hard); border-radius:var(--radius-md); font-size:12.5px; font-family:var(--font-body); resize:vertical; outline:none; margin-bottom:12px;")} />
            <label className="lr-hover" style={css("display:flex; align-items:center; gap:12px; padding:12px 14px; border:1px dashed var(--line-hard); border-radius:var(--radius-md); cursor:pointer; margin-bottom:14px;")}><span style={css("color:var(--ink-subtle);")}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5-5 5 5M12 5v12" /></svg></span><span style={css("font-size:12.5px; font-weight:600;")}>إرفاق مخطط المساحة الموقّع</span></label>
            <button className="lr-press" onClick={() => navigate("/survey")} style={css("width:100%; height:44px; border-radius:var(--radius-md); border:1px solid var(--brand-600); background:var(--brand-600); color:#fff; font-size:14px; font-weight:600; cursor:pointer;")}>اعتماد ورفع التقرير</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Milestone({ label, state }: { label: string; state: "done" | "active" | "todo" }) {
  if (state === "done") {
    return (
      <div style={css("display:flex; align-items:center; gap:11px;")}>
        <span style={css("width:22px; height:22px; border-radius:9999px; background:var(--success); color:#fff; display:inline-flex; align-items:center; justify-content:center;")}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5L20 7" /></svg></span>
        <span style={css("font-size:13px; font-weight:600;")}>{label}</span>
      </div>
    );
  }
  if (state === "active") {
    return (
      <div style={css("display:flex; align-items:center; gap:11px;")}>
        <span style={css("width:22px; height:22px; border-radius:9999px; border:2px solid var(--brand-600); background:var(--brand-50); flex-shrink:0;")} />
        <span style={css("font-size:13px; font-weight:600; color:var(--brand-700);")}>{label}</span>
      </div>
    );
  }
  return (
    <div style={css("display:flex; align-items:center; gap:11px;")}>
      <span style={css("width:22px; height:22px; border-radius:9999px; border:2px solid var(--line-hard); flex-shrink:0;")} />
      <span style={css("font-size:13px; color:var(--ink-muted);")}>{label}</span>
    </div>
  );
}

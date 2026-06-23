import { useNavigate } from "react-router-dom";
import { KpiCard } from "../components/primitives";
import { css } from "../lib/css";
import { APPS } from "../lib/data";
import { decorate, kpiApplicant } from "../lib/decorate";
import { iconSvg } from "../lib/icons";

export function AppDashboard() {
  const navigate = useNavigate();
  const myApps = APPS.filter((a) => a.applicant.name === "نور أحمد");
  const kpis = kpiApplicant(myApps);
  const myAppsDecor = myApps.map(decorate);
  const goSubmit = () => navigate("/portal/submit");

  return (
    <div className="lr-screen">
      <div style={css("display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:24px;")}>
        {kpis.map((k) => <KpiCard key={k.label} kpi={k} />)}
      </div>
      <div style={css("display:grid; grid-template-columns:1.6fr 1fr; gap:20px; align-items:start;")}>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
          <div style={css("padding:16px 20px; border-bottom:1px solid var(--line-soft); display:flex; align-items:center; justify-content:space-between;")}>
            <h2 style={css("margin:0; font-size:16px; font-weight:600;")}>طلباتي الحالية</h2>
            <span className="lr-link mono" onClick={goSubmit} style={css("font-size:12px; color:var(--brand-700); font-weight:600;")}>+ تقديم طلب</span>
          </div>
          {myAppsDecor.map((a) => (
            <div key={a.id} className="lr-rowh" onClick={() => navigate("/portal/track?app=" + a.id)} style={css("padding:16px 20px; border-bottom:1px solid var(--line-soft); cursor:pointer; display:flex; gap:14px; align-items:flex-start;")}>
              <span style={css("width:42px; height:42px; flex-shrink:0; border-radius:var(--radius-md); background:var(--brand-50); color:var(--brand-700); display:inline-flex; align-items:center; justify-content:center; padding:11px;")} dangerouslySetInnerHTML={{ __html: iconSvg("docs") }} />
              <div style={css("flex:1; min-width:0;")}>
                <div style={css("display:flex; align-items:center; gap:10px; flex-wrap:wrap;")}>
                  <span style={css("font-size:14.5px; font-weight:600;")}>{a.typeAr}</span>
                  <span style={css(a.badgeStyle)}>{a.statusAr}</span>
                </div>
                <div style={css("font-family:var(--font-body); font-size:13px; color:var(--ink-muted); margin-top:5px; line-height:1.5;")}>قطعة {a.parcel.n} · حوض {a.parcel.basin} · {a.zoneAr}</div>
                <div className="mono" style={css("font-size:11px; color:var(--ink-subtle); margin-top:7px;")}>{a.id} · حُدّث {a.updated}</div>
              </div>
              <span style={css("color:var(--ink-subtle); align-self:center;")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ transform: "scaleX(-1)" }}><path d="m9 18 6-6-6-6" /></svg>
              </span>
            </div>
          ))}
        </div>
        <div style={css("display:flex; flex-direction:column; gap:20px;")}>
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:18px 20px;")}>
            <h3 style={css("margin:0 0 14px; font-size:14px; font-weight:600;")}>بحاجة إلى إجراء منك</h3>
            <div style={css("display:flex; flex-direction:column; gap:12px;")}>
              <div style={css("display:flex; gap:12px; align-items:flex-start; padding:12px; background:var(--warning-soft); border-radius:var(--radius-md);")}>
                <span style={css("color:var(--warning); flex-shrink:0; margin-top:1px;")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></svg>
                </span>
                <div>
                  <div style={css("font-size:13px; font-weight:600;")}>وثائق ناقصة — طلب الإفراز</div>
                  <div style={css("font-family:var(--font-body); font-size:12.5px; color:var(--ink-muted); margin-top:3px; line-height:1.5;")}>مطلوب مخطط الإفراز وموافقة البلدية لاستكمال LRMIS-2026-0009.</div>
                </div>
              </div>
              <div style={css("display:flex; gap:12px; align-items:flex-start; padding:12px; background:var(--info-soft); border-radius:var(--radius-md);")}>
                <span style={css("color:var(--info); flex-shrink:0; margin-top:1px;")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 8h.01M11 12h1v4h1" /></svg>
                </span>
                <div>
                  <div style={css("font-size:13px; font-weight:600;")}>تحديث: تمّت المساحة</div>
                  <div style={css("font-family:var(--font-body); font-size:12.5px; color:var(--ink-muted); margin-top:3px; line-height:1.5;")}>انتقل طلب نقل الملكية إلى المراجعة القانونية النهائية.</div>
                </div>
              </div>
            </div>
          </div>
          <div style={css("background:var(--brand-600); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px; color:#fff;")}>
            <h3 style={css("margin:0 0 6px; font-size:15px; font-weight:600;")}>ابدأ معاملة جديدة</h3>
            <p style={css("margin:0 0 14px; font-family:var(--font-body); font-size:13px; color:rgba(255,255,255,.82); line-height:1.55;")}>نقل ملكية، تسجيل أولي، إفراز، رهن أو تصحيح قيد — في خطوات موجَّهة.</p>
            <button className="lr-press" onClick={goSubmit} style={css("width:100%; height:40px; border-radius:var(--radius-md); border:none; background:#fff; color:var(--brand-700); font-weight:600; font-size:14px; cursor:pointer;")}>تقديم طلب جديد</button>
          </div>
        </div>
      </div>
    </div>
  );
}

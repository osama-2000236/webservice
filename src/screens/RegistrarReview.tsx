import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { css } from "../lib/css";
import { APPS, byId } from "../lib/data";
import { decorate } from "../lib/decorate";

const CHECKLIST = [
  { t: "تطابق الوثائق مع سجل الملكية", d: "السند السابق وصورة الهوية موثّقة.", on: true },
  { t: "تقرير المساحة معتمد", d: "المساحة الميدانية مطابقة للمخطط.", on: true },
  { t: "خلوّ القطعة من الاعتراضات والحقوق", d: "لا توجد اعتراضات أو حقوق ارتفاق مسجّلة.", on: false },
  { t: "براءة الذمة الضريبية", d: "لا توجد التزامات مالية معلّقة.", on: true },
];

export function RegistrarReview() {
  const navigate = useNavigate();
  const { id } = useParams();
  const reviewApps = APPS.filter((a) => ["legal_review", "approved", "under_objection"].includes(a.status)).map(decorate);
  const [selId, setSelId] = useState(id || reviewApps[0]?.id || APPS[0].id);
  const sel = decorate(byId(selId));
  const [decision, setDecision] = useState<"approved" | "on_hold" | "rejected" | null>(null);

  return (
    <div className="lr-screen" style={css("display:grid; grid-template-columns:320px 1fr; gap:20px; align-items:start;")}>
      <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
        <div style={css("padding:15px 18px; border-bottom:1px solid var(--line-soft);")}><h2 style={css("margin:0; font-size:15px; font-weight:600;")}>طابور المراجعة</h2><div style={css("font-family:var(--font-body); font-size:12px; color:var(--ink-muted); margin-top:3px;")}>طلبات بانتظار القرار القانوني</div></div>
        {reviewApps.map((a) => (
          <div key={a.id} className="lr-rowh" onClick={() => setSelId(a.id)} style={css(`padding:14px 18px; border-bottom:1px solid var(--line-soft); cursor:pointer; ${a.id === selId ? "background:var(--surface-muted);" : ""}`)}>
            <div style={css("display:flex; align-items:center; justify-content:space-between;")}><span className="mono" style={css("font-size:11.5px; color:var(--ink-subtle);")}>{a.id}</span><span style={css(a.badgeStyle)}>{a.statusAr}</span></div>
            <div style={css("font-size:13.5px; font-weight:600; margin-top:6px;")}>{a.typeAr}</div>
            <div style={css("font-family:var(--font-body); font-size:12px; color:var(--ink-muted); margin-top:2px;")}>{a.applicant.name} · قطعة {a.parcel.n}</div>
          </div>
        ))}
      </div>
      <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
        <div style={css("padding:20px 24px; border-bottom:1px solid var(--line-soft); display:flex; align-items:center; justify-content:space-between;")}>
          <div><div style={css("display:flex; align-items:center; gap:10px;")}><h2 style={css("margin:0; font-size:17px; font-weight:600;")}>{sel.typeAr}</h2><span style={css(sel.badgeStyle)}>{sel.statusAr}</span></div><div className="mono" style={css("font-size:12px; color:var(--ink-subtle); margin-top:5px;")}>{sel.id} · {sel.applicant.name} · قطعة {sel.parcel.n}</div></div>
          <button className="lr-link" onClick={() => navigate("/staff/applications/" + sel.id)} style={css("font-size:12.5px; font-weight:600; color:var(--brand-700); background:none; border:none; cursor:pointer;")}>عرض كامل التفاصيل ←</button>
        </div>
        <div style={css("padding:24px; display:grid; grid-template-columns:1.2fr 1fr; gap:28px;")}>
          <div>
            <h3 style={css("margin:0 0 14px; font-size:14px; font-weight:600;")}>قائمة التحقق القانوني</h3>
            <div style={css("display:flex; flex-direction:column; gap:11px;")}>
              {CHECKLIST.map((c) => (
                <label key={c.t} className="lr-hover" style={css("display:flex; align-items:flex-start; gap:11px; padding:12px 14px; border:1px solid var(--line-soft); border-radius:var(--radius-md); cursor:pointer;")}>
                  <input type="checkbox" defaultChecked={c.on} style={css("accent-color:var(--brand-600); width:17px; height:17px; margin-top:1px;")} />
                  <div><div style={css("font-size:13px; font-weight:600;")}>{c.t}</div><div style={css("font-family:var(--font-body); font-size:11.5px; color:var(--ink-muted); margin-top:2px;")}>{c.d}</div></div>
                </label>
              ))}
            </div>
          </div>
          <div>
            <h3 style={css("margin:0 0 14px; font-size:14px; font-weight:600;")}>القرار</h3>
            <div style={css("display:flex; flex-direction:column; gap:10px; margin-bottom:16px;")}>
              <button onClick={() => setDecision("approved")} className="lr-hover lr-press" style={css(`display:flex; align-items:center; gap:11px; padding:13px 15px; border:1.5px solid var(--success); border-radius:var(--radius-md); background:${decision === "approved" ? "var(--success-soft)" : "var(--success-soft)"}; cursor:pointer; text-align:start;`)}><span style={css("color:var(--success);")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.1V12a10 10 0 1 1-5.9-9.1" /><path d="m9 11 3 3L22 4" /></svg></span><div><div style={css("font-size:13.5px; font-weight:600; color:var(--success);")}>اعتماد الطلب</div><div style={css("font-family:var(--font-body); font-size:11.5px; color:var(--ink-muted);")}>ينتقل إلى إصدار السند</div></div></button>
              <button onClick={() => setDecision("on_hold")} className="lr-hover lr-press" style={css(`display:flex; align-items:center; gap:11px; padding:13px 15px; border:1px solid ${decision === "on_hold" ? "var(--warning)" : "var(--line-hard)"}; border-radius:var(--radius-md); background:var(--surface); cursor:pointer; text-align:start;`)}><span style={css("color:var(--warning);")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" /></svg></span><div><div style={css("font-size:13.5px; font-weight:600;")}>تعليق لاستكمال</div><div style={css("font-family:var(--font-body); font-size:11.5px; color:var(--ink-muted);")}>طلب توضيح أو وثيقة</div></div></button>
              <button onClick={() => setDecision("rejected")} className="lr-hover lr-press" style={css(`display:flex; align-items:center; gap:11px; padding:13px 15px; border:1px solid ${decision === "rejected" ? "var(--danger)" : "var(--line-hard)"}; border-radius:var(--radius-md); background:var(--surface); cursor:pointer; text-align:start;`)}><span style={css("color:var(--danger);")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="m15 9-6 6M9 9l6 6" /></svg></span><div><div style={css("font-size:13.5px; font-weight:600;")}>رفض الطلب</div><div style={css("font-family:var(--font-body); font-size:11.5px; color:var(--ink-muted);")}>مع بيان الأسباب</div></div></button>
            </div>
            <textarea placeholder="حيثيات القرار وسنده القانوني…" style={css("width:100%; min-height:90px; padding:11px 13px; border:1px solid var(--line-hard); border-radius:var(--radius-md); font-size:12.5px; font-family:var(--font-body); resize:vertical; outline:none; margin-bottom:14px;")} />
            <div style={css("display:flex; align-items:center; gap:10px; padding:12px 14px; background:var(--surface-subtle); border-radius:var(--radius-md); margin-bottom:14px;")}><span style={css("color:var(--brand-700);")}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z" /></svg></span><div style={css("flex:1;")}><div style={css("font-size:12px; font-weight:600;")}>توقيع رقمي</div><div className="mono" style={css("font-size:10.5px; color:var(--ink-subtle);")}>أمل الزهور · REG-RM-09</div></div></div>
            <button className="lr-press" style={css("width:100%; height:44px; border-radius:var(--radius-md); border:1px solid var(--brand-600); background:var(--brand-600); color:#fff; font-size:14px; font-weight:600; cursor:pointer;")}>توقيع واعتماد القرار</button>
          </div>
        </div>
      </div>
    </div>
  );
}

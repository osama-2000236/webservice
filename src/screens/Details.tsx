import { useState } from "react";
import { useParams } from "react-router-dom";
import { WorkflowTimeline } from "../components/primitives";
import { css } from "../lib/css";
import { byId } from "../lib/data";
import { decorate, decorDoc, decorEvent, transitionsFor } from "../lib/decorate";

export function Details() {
  const { id } = useParams();
  const sel = decorate(byId(id));
  const selDocs = sel.docs.map(decorDoc);
  const selEvents = sel.events.map(decorEvent);
  const transitions = transitionsFor(sel);

  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const surveyor = sel.surveyor || "لم يُسند";
  const registrar = sel.registrar || "لم يُسند";
  const internalNote = sel.objection ? "اعتراض: " + sel.objection.reason : "لا توجد ملاحظات داخلية مسجّلة.";

  const runTransition = (k: string, label: string, reasonRequired: boolean) => {
    if (reasonRequired && !note.trim()) {
      setError("هذا الانتقال يتطلب تسجيل سبب في حقل الملاحظة.");
      setDone(null);
      return;
    }
    setError(null);
    setDone(`تم تطبيق الانتقال: ${label}${note.trim() ? " — " + note.trim() : ""}`);
  };

  return (
    <div className="lr-screen">
      <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px 24px; margin-bottom:20px; display:flex; align-items:flex-start; justify-content:space-between; gap:20px;")}>
        <div>
          <div style={css("display:flex; align-items:center; gap:12px; flex-wrap:wrap;")}>
            <h2 style={css("margin:0; font-size:19px; font-weight:600;")}>{sel.typeAr}</h2>
            <span style={css(sel.badgeStyle)}>{sel.statusAr}</span>
            <span style={css(`font-size:12px; font-weight:600; color:${sel.prioColor};`)}>أولوية {sel.prioAr}</span>
          </div>
          <div className="mono" style={css("font-size:12px; color:var(--ink-subtle); margin-top:7px;")}>{sel.id} · قُدّم {sel.submitted} · حُدّث {sel.updated}</div>
        </div>
        <div style={css("text-align:end;")}>
          <div style={css("font-family:var(--font-body); font-size:12px; color:var(--ink-muted);")}>القطعة العقارية</div>
          <div className="mono" style={css("font-size:16px; font-weight:600; margin-top:2px;")}>{sel.parcel.n} / حوض {sel.parcel.basin}</div>
          <div style={css("font-size:12px; color:var(--ink-muted); margin-top:2px;")}>{sel.zoneAr} · {sel.useAr}</div>
        </div>
      </div>
      <div style={css("display:grid; grid-template-columns:1.55fr 1fr; gap:20px; align-items:start;")}>
        <div style={css("display:flex; flex-direction:column; gap:20px;")}>
          {sel.objection ? (
            <div style={css("background:var(--danger-soft); border:1px solid rgba(168,50,50,.25); border-radius:var(--radius-lg); padding:16px 20px;")}>
              <div style={css("display:flex; align-items:center; gap:8px; margin-bottom:8px;")}><span style={css("color:var(--danger);")}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z" /><path d="M12 8v4M12 16h.01" /></svg></span><h3 style={css("margin:0; font-size:14px; font-weight:600; color:var(--danger);")}>اعتراض مسجّل على المعاملة</h3></div>
              <p style={css("margin:0; font-family:var(--font-body); font-size:13px; color:var(--ink-muted); line-height:1.6;")}>{sel.objection.reason}</p>
              <div className="mono" style={css("font-size:11px; color:var(--ink-subtle); margin-top:8px;")}>مقدّم الاعتراض: {sel.objection.by} · {sel.objection.date}</div>
            </div>
          ) : null}
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px 24px;")}>
            <h3 style={css("margin:0 0 16px; font-size:15px; font-weight:600;")}>بيانات الطلب</h3>
            <p style={css("margin:0 0 18px; font-family:var(--font-body); font-size:13.5px; color:var(--ink-muted); line-height:1.65;")}>{sel.desc}</p>
            <div style={css("display:grid; grid-template-columns:1fr 1fr 1fr; gap:18px;")}>
              <Cell label="المُقدِّم" value={sel.applicant.name} sub={sel.applicant.nid} />
              <Cell label="الصفة" value={sel.applicant.kindAr} />
              <Cell label="الهاتف" value={sel.applicant.phone} mono ltr />
              <Cell label="رقم البلوك" value={sel.parcel.block} mono />
              <div><div style={css("font-family:var(--font-body); font-size:11.5px; color:var(--ink-subtle); margin-bottom:4px;")}>المساحة</div><div style={css("font-size:13.5px; font-weight:600;")}><span className="mono">{sel.parcel.area}</span> م²</div></div>
              <Cell label="الموقع" value="31.90, 35.20" mono />
            </div>
          </div>
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px 24px;")}>
            <h3 style={css("margin:0 0 14px; font-size:15px; font-weight:600;")}>الوثائق والتحقق</h3>
            <div style={css("display:flex; flex-direction:column; gap:10px;")}>
              {selDocs.map((d, i) => (
                <div key={i} style={css("display:flex; align-items:center; gap:12px; padding:12px 14px; border:1px solid var(--line-soft); border-radius:var(--radius-md);")}>
                  <span style={css("color:var(--ink-subtle);")}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg></span>
                  <div style={css("flex:1;")}><div style={css("font-size:13px; font-weight:600;")}>{d.t}</div><div className="mono" style={css("font-size:10.5px; color:var(--ink-subtle); margin-top:2px;")}>{d.k} · {d.reqAr}</div></div>
                  <span style={css(d.stStyle)}>{d.stAr}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px 24px;")}>
            <h3 style={css("margin:0 0 16px; font-size:15px; font-weight:600;")}>سجلّ المعاملة (Audit)</h3>
            <WorkflowTimeline events={selEvents} compact />
          </div>
        </div>
        <div style={css("display:flex; flex-direction:column; gap:20px; position:sticky; top:96px;")}>
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px;")}>
            <h3 style={css("margin:0 0 6px; font-size:14px; font-weight:600;")}>إجراءات سير العمل</h3>
            <p style={css("margin:0 0 16px; font-family:var(--font-body); font-size:12px; color:var(--ink-muted); line-height:1.5;")}>انتقالات مسموحة من الحالة الحالية وفق آلة الحالات.</p>
            <div style={css("display:flex; flex-direction:column; gap:10px;")}>
              {transitions.length === 0 ? (
                <div style={css("font-family:var(--font-body); font-size:12.5px; color:var(--ink-subtle); padding:10px; background:var(--surface-subtle); border-radius:var(--radius-md);")}>لا توجد انتقالات متاحة من هذه الحالة.</div>
              ) : null}
              {transitions.map((t) => (
                <button key={t.k} className="lr-press" onClick={() => runTransition(t.k, t.l, t.reasonRequired)} style={css(t.style)}>
                  {t.l}{t.reasonRequired ? " *" : ""}
                </button>
              ))}
            </div>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="ملاحظة / سبب القرار (تُسجَّل في السجل)…" style={css("width:100%; margin-top:14px; min-height:64px; padding:10px 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); font-size:12.5px; font-family:var(--font-body); resize:vertical; outline:none;")} />
            {error ? <div style={css("margin-top:8px; font-size:12px; color:var(--danger); font-weight:600;")}>{error}</div> : null}
            {done ? <div style={css("margin-top:8px; font-size:12px; color:var(--success); font-weight:600;")}>{done}</div> : null}
          </div>
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px;")}>
            <h3 style={css("margin:0 0 14px; font-size:14px; font-weight:600;")}>الإسناد</h3>
            <div style={css("display:flex; align-items:center; justify-content:space-between; padding-bottom:12px; margin-bottom:12px; border-bottom:1px solid var(--line-soft);")}>
              <div style={css("display:flex; align-items:center; gap:10px;")}><span style={css("width:32px; height:32px; border-radius:9999px; background:#d9e3c4; color:var(--brand-700); display:inline-flex; align-items:center; justify-content:center; font-size:12px; font-weight:600;")}>سي</span><div><div style={css("font-size:12.5px; font-weight:600;")}>المساح</div><div className="mono" style={css("font-size:10.5px; color:var(--ink-subtle);")}>{surveyor}</div></div></div>
              <button className="lr-link" style={css("font-size:11.5px; font-weight:600; color:var(--brand-700); background:none; border:none; cursor:pointer;")}>تغيير</button>
            </div>
            <div style={css("display:flex; align-items:center; justify-content:space-between;")}>
              <div style={css("display:flex; align-items:center; gap:10px;")}><span style={css("width:32px; height:32px; border-radius:9999px; background:var(--accent-100); color:var(--accent-700); display:inline-flex; align-items:center; justify-content:center; font-size:12px; font-weight:600;")}>أز</span><div><div style={css("font-size:12.5px; font-weight:600;")}>أمين السجل</div><div className="mono" style={css("font-size:10.5px; color:var(--ink-subtle);")}>{registrar}</div></div></div>
              <button className="lr-link" style={css("font-size:11.5px; font-weight:600; color:var(--brand-700); background:none; border:none; cursor:pointer;")}>تغيير</button>
            </div>
          </div>
          <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px;")}>
            <h3 style={css("margin:0 0 12px; font-size:14px; font-weight:600;")}>ملاحظات داخلية</h3>
            <div style={css("font-family:var(--font-body); font-size:12.5px; color:var(--ink-muted); line-height:1.6; padding:12px; background:var(--surface-subtle); border-radius:var(--radius-md);")}>{internalNote}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Cell({ label, value, sub, mono = false, ltr = false }: { label: string; value: string; sub?: string; mono?: boolean; ltr?: boolean }) {
  return (
    <div>
      <div style={css("font-family:var(--font-body); font-size:11.5px; color:var(--ink-subtle); margin-bottom:4px;")}>{label}</div>
      <div className={mono ? "mono" : undefined} style={css(`font-size:13.5px; font-weight:600;${ltr ? " direction:ltr; text-align:right;" : ""}`)}>{value}</div>
      {sub ? <div className="mono" style={css("font-size:10.5px; color:var(--ink-subtle); margin-top:2px;")}>{sub}</div> : null}
    </div>
  );
}

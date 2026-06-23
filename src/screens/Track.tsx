import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { WorkflowTimeline } from "../components/primitives";
import { css } from "../lib/css";
import { APPS, byId } from "../lib/data";
import { decorate, decorDoc, decorEvent } from "../lib/decorate";

export function Track() {
  const [params] = useSearchParams();
  const myApps = APPS.filter((a) => a.applicant.name === "نور أحمد");
  const [selId, setSelId] = useState(params.get("app") || myApps[0].id);
  const myAppsDecor = myApps.map(decorate);
  const sel = decorate(byId(selId));
  const selDocs = sel.docs.map(decorDoc);
  const selEvents = sel.events.map(decorEvent);

  return (
    <div className="lr-screen" style={css("display:grid; grid-template-columns:340px 1fr; gap:20px; align-items:start;")}>
      <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
        <div style={css("padding:16px; border-bottom:1px solid var(--line-soft);")}>
          <div style={css("position:relative; display:flex; align-items:center;")}>
            <span style={css("position:absolute; inset-inline-start:11px; color:var(--ink-subtle);")}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg></span>
            <input placeholder="رقم الطلب أو القطعة…" style={css("width:100%; height:38px; padding:0 34px 0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); font-size:13px; outline:none;")} />
          </div>
        </div>
        {myAppsDecor.map((a) => (
          <div key={a.id} className="lr-rowh" onClick={() => setSelId(a.id)} style={css(`padding:14px 16px; border-bottom:1px solid var(--line-soft); cursor:pointer; ${a.id === selId ? "background:var(--surface-muted);" : ""}`)}>
            <div style={css("display:flex; align-items:center; justify-content:space-between; gap:8px;")}>
              <span className="mono" style={css("font-size:11.5px; color:var(--ink-subtle);")}>{a.id}</span>
              <span style={css(a.badgeStyle)}>{a.statusAr}</span>
            </div>
            <div style={css("font-size:14px; font-weight:600; margin-top:7px;")}>{a.typeAr}</div>
            <div style={css("font-family:var(--font-body); font-size:12.5px; color:var(--ink-muted); margin-top:3px;")}>قطعة {a.parcel.n} · {a.zoneAr}</div>
          </div>
        ))}
      </div>
      <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
        <div style={css("padding:20px 24px; border-bottom:1px solid var(--line-soft); background:var(--surface-muted);")}>
          <div style={css("display:flex; align-items:flex-start; justify-content:space-between; gap:16px;")}>
            <div>
              <div style={css("display:flex; align-items:center; gap:10px;")}>
                <h2 style={css("margin:0; font-size:18px; font-weight:600;")}>{sel.typeAr}</h2>
                <span style={css(sel.badgeStyle)}>{sel.statusAr}</span>
              </div>
              <div className="mono" style={css("font-size:12px; color:var(--ink-subtle); margin-top:6px;")}>{sel.id} · قُدّم {sel.submitted}</div>
            </div>
            <div style={css("text-align:end;")}><div style={css("font-family:var(--font-body); font-size:12px; color:var(--ink-muted);")}>القطعة</div><div className="mono" style={css("font-size:14px; font-weight:600; margin-top:2px;")}>{sel.parcel.n} / حوض {sel.parcel.basin}</div></div>
          </div>
          <p style={css("margin:14px 0 0; font-family:var(--font-body); font-size:13.5px; color:var(--ink-muted); line-height:1.6;")}>{sel.desc}</p>
        </div>
        <div style={css("padding:24px; display:grid; grid-template-columns:1.3fr 1fr; gap:28px;")}>
          <div>
            <h3 style={css("margin:0 0 18px; font-size:14px; font-weight:600;")}>مسار المعاملة</h3>
            <WorkflowTimeline events={selEvents} />
          </div>
          <div>
            <h3 style={css("margin:0 0 14px; font-size:14px; font-weight:600;")}>الوثائق</h3>
            <div style={css("display:flex; flex-direction:column; gap:9px; margin-bottom:22px;")}>
              {selDocs.map((d, i) => (
                <div key={i} style={css("display:flex; align-items:center; gap:10px; padding:10px 12px; border:1px solid var(--line-soft); border-radius:var(--radius-md);")}>
                  <span style={css("color:var(--ink-subtle);")}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg></span>
                  <span style={css("flex:1; font-size:12.5px; font-weight:500;")}>{d.t}</span>
                  <span style={css(d.stStyle)}>{d.stAr}</span>
                </div>
              ))}
            </div>
            <div style={css("padding:16px; background:var(--surface-subtle); border-radius:var(--radius-md);")}>
              <div style={css("font-size:12.5px; font-weight:600; margin-bottom:10px;")}>معلومات المعالجة</div>
              <div style={css("display:flex; justify-content:space-between; margin-bottom:8px;")}><span style={css("font-size:12px; color:var(--ink-muted);")}>المساح</span><span className="mono" style={css("font-size:12px; font-weight:600;")}>{sel.surveyor || "لم يُسند"}</span></div>
              <div style={css("display:flex; justify-content:space-between; margin-bottom:8px;")}><span style={css("font-size:12px; color:var(--ink-muted);")}>أمين السجل</span><span className="mono" style={css("font-size:12px; font-weight:600;")}>{sel.registrar || "لم يُسند"}</span></div>
              <div style={css("display:flex; justify-content:space-between;")}><span style={css("font-size:12px; color:var(--ink-muted);")}>آخر تحديث</span><span style={css("font-size:12px; font-weight:600;")}>{sel.updated}</span></div>
            </div>
            <button className="lr-hover lr-press" style={css("width:100%; height:40px; margin-top:14px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:13px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:8px;")}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3" /><path d="M7 11l5 5 5-5M12 16V4" /></svg>تقديم اعتراض / استفسار</button>
          </div>
        </div>
      </div>
    </div>
  );
}

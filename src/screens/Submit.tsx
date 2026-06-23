import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { css } from "../lib/css";
import { TYPES, ZONES } from "../lib/data";
import { createApplication } from "../lib/api";

const STEP_LABELS = ["نوع المعاملة", "المُقدِّم", "القطعة", "الوثائق", "المراجعة"];

export function Submit() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const submitTypes = Object.keys(TYPES).map((k) => ({ k, ar: TYPES[k] }));
  const zonesList = Object.keys(ZONES).map((k) => ({ k, ar: ZONES[k] }));

  const canPrev = step > 0;
  const stepNext = () => setStep((n) => Math.min(4, n + 1));
  const stepPrev = () => setStep((n) => Math.max(0, n - 1));
  const submitDone = () => {
    void createApplication();
    navigate("/portal/track");
  };

  return (
    <div className="lr-screen" style={css("display:grid; grid-template-columns:1fr 320px; gap:20px; align-items:start;")}>
      <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
        <div style={css("padding:20px 24px; border-bottom:1px solid var(--line-soft);")}>
          <div style={css("display:flex; align-items:center; gap:6px;")}>
            {STEP_LABELS.map((l, i) => {
              const numStyle = `width:28px; height:28px; border-radius:9999px; display:inline-flex; align-items:center; justify-content:center; font-size:13px; font-weight:600; flex-shrink:0; border:1.5px solid ${i <= step ? "var(--brand-600)" : "var(--line-hard)"}; background:${i < step ? "var(--brand-600)" : i === step ? "var(--brand-50)" : "var(--surface)"}; color:${i < step ? "#fff" : i === step ? "var(--brand-700)" : "var(--ink-subtle)"};`;
              const labStyle = `font-size:12.5px; font-weight:${i === step ? "600" : "500"}; color:${i <= step ? "var(--ink)" : "var(--ink-subtle)"};`;
              return (
                <div key={i} onClick={() => setStep(i)} style={css("display:flex; align-items:center; gap:9px; cursor:pointer; flex:1;")}>
                  <span style={css(numStyle)}>
                    {i < step ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5L20 7" /></svg> : null}
                  </span>
                  <span style={css(labStyle)}>{l}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div style={css("padding:24px;")}>
          {step === 0 ? (
            <>
              <h2 style={css("margin:0 0 4px; font-size:17px; font-weight:600;")}>نوع المعاملة</h2>
              <p style={css("margin:0 0 18px; font-family:var(--font-body); font-size:13.5px; color:var(--ink-muted);")}>اختر نوع التسجيل المطلوب وأولويته.</p>
              <div style={css("display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:22px;")}>
                {submitTypes.map((ty, i) => (
                  <label key={ty.k} className="lr-hover" style={css("display:flex; align-items:center; gap:11px; padding:14px; border:1px solid var(--line-hard); border-radius:var(--radius-md); cursor:pointer;")}>
                    <input type="radio" name="atype" defaultChecked={i === 0} style={css("accent-color:var(--brand-600); width:17px; height:17px;")} />
                    <span>
                      <span style={css("display:block; font-size:14px; font-weight:600;")}>{ty.ar}</span>
                      <span className="mono" style={css("font-size:10.5px; color:var(--ink-subtle);")}>{ty.k}</span>
                    </span>
                  </label>
                ))}
              </div>
              <label style={css("display:block; font-size:13px; font-weight:600; margin-bottom:8px;")}>الأولوية</label>
              <div style={css("display:flex; gap:10px;")}>
                {["عادية", "مرتفعة", "عاجلة"].map((p, i) => (
                  <label key={p} className="lr-hover" style={css("flex:1; display:flex; align-items:center; gap:9px; padding:11px 14px; border:1px solid var(--line-hard); border-radius:var(--radius-md); cursor:pointer;")}>
                    <input type="radio" name="prio" defaultChecked={i === 0} style={css("accent-color:var(--brand-600);")} />
                    {p}
                  </label>
                ))}
              </div>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <h2 style={css("margin:0 0 4px; font-size:17px; font-weight:600;")}>بيانات المُقدِّم</h2>
              <p style={css("margin:0 0 18px; font-family:var(--font-body); font-size:13.5px; color:var(--ink-muted);")}>تُعبّأ تلقائياً من ملفك، يمكنك التعديل.</p>
              <div style={css("display:grid; grid-template-columns:1fr 1fr; gap:16px;")}>
                <div><label style={css("display:block; font-size:12.5px; font-weight:600; margin-bottom:6px;")}>الاسم الكامل</label><input defaultValue="نور أحمد" style={css("width:100%; height:40px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface-subtle); font-size:13.5px;")} /></div>
                <div><label style={css("display:block; font-size:12.5px; font-weight:600; margin-bottom:6px;")}>صفة المُقدِّم</label><select style={css("width:100%; height:40px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:13.5px;")}><option>مواطن</option><option>شركة</option><option>وكيل قانوني</option></select></div>
                <div><label style={css("display:block; font-size:12.5px; font-weight:600; margin-bottom:6px;")}>رقم الهوية</label><input defaultValue="412 998 776" className="mono" style={css("width:100%; height:40px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:13.5px;")} /></div>
                <div><label style={css("display:block; font-size:12.5px; font-weight:600; margin-bottom:6px;")}>رقم الجوال</label><input defaultValue="0599-123-456" className="mono" style={css("width:100%; height:40px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:13.5px; direction:ltr; text-align:right;")} /></div>
              </div>
              <label style={css("display:flex; align-items:center; gap:9px; margin-top:18px; font-size:13px; color:var(--ink-muted); cursor:pointer;")}><input type="checkbox" style={css("accent-color:var(--brand-600); width:16px; height:16px;")} />أُقدّم الطلب بصفتي وكيلاً عن المالك</label>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <h2 style={css("margin:0 0 4px; font-size:17px; font-weight:600;")}>بيانات القطعة</h2>
              <p style={css("margin:0 0 18px; font-family:var(--font-body); font-size:13.5px; color:var(--ink-muted);")}>حدّد القطعة العقارية ومرجعها الجغرافي (GeoJSON).</p>
              <div style={css("display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; margin-bottom:16px;")}>
                <div><label style={css("display:block; font-size:12.5px; font-weight:600; margin-bottom:6px;")}>رقم القطعة</label><input placeholder="145" className="mono" style={css("width:100%; height:40px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); font-size:13.5px;")} /></div>
                <div><label style={css("display:block; font-size:12.5px; font-weight:600; margin-bottom:6px;")}>رقم الحوض</label><input placeholder="3" className="mono" style={css("width:100%; height:40px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); font-size:13.5px;")} /></div>
                <div><label style={css("display:block; font-size:12.5px; font-weight:600; margin-bottom:6px;")}>رقم البلوك</label><input placeholder="12" className="mono" style={css("width:100%; height:40px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); font-size:13.5px;")} /></div>
                <div><label style={css("display:block; font-size:12.5px; font-weight:600; margin-bottom:6px;")}>المنطقة / الحي</label><select style={css("width:100%; height:40px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:13.5px;")}>{zonesList.map((z) => <option key={z.k}>{z.ar}</option>)}</select></div>
                <div><label style={css("display:block; font-size:12.5px; font-weight:600; margin-bottom:6px;")}>نوع الاستعمال</label><select style={css("width:100%; height:40px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:13.5px;")}><option>سكني</option><option>زراعي</option><option>تجاري</option><option>صناعي</option></select></div>
                <div><label style={css("display:block; font-size:12.5px; font-weight:600; margin-bottom:6px;")}>المساحة (م²)</label><input placeholder="480" className="mono" style={css("width:100%; height:40px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); font-size:13.5px;")} /></div>
              </div>
              <div style={css("display:flex; gap:12px; align-items:center; padding:14px; background:var(--surface-subtle); border-radius:var(--radius-md);")}>
                <span style={css("color:var(--brand-700);")}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21c-4-5-7-8-7-11a7 7 0 0 1 14 0c0 3-3 6-7 11z" /><circle cx="12" cy="10" r="2.4" /></svg>
                </span>
                <div style={css("flex:1;")}>
                  <div style={css("font-size:13px; font-weight:600;")}>الموقع الجغرافي</div>
                  <div className="mono" style={css("font-size:11.5px; color:var(--ink-subtle); margin-top:2px;")}>Point · 35.2008, 31.9025</div>
                </div>
                <button className="lr-hover lr-press" style={css("height:34px; padding:0 14px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:12.5px; font-weight:600; cursor:pointer;")}>تحديد على الخريطة</button>
              </div>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <h2 style={css("margin:0 0 4px; font-size:17px; font-weight:600;")}>الوثائق المطلوبة</h2>
              <p style={css("margin:0 0 18px; font-family:var(--font-body); font-size:13.5px; color:var(--ink-muted);")}>ارفع الوثائق الإلزامية بصيغة PDF أو صورة واضحة.</p>
              <div style={css("display:flex; flex-direction:column; gap:12px;")}>
                <div style={css("display:flex; align-items:center; gap:14px; padding:16px; border:1px dashed var(--line-hard); border-radius:var(--radius-md);")}><span style={css("color:var(--success);")}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="m9 14 2 2 4-4" /></svg></span><div style={css("flex:1;")}><div style={css("font-size:13.5px; font-weight:600;")}>سند الملكية السابق <span style={css("color:var(--danger);")}>*</span></div><div className="mono" style={css("font-size:11px; color:var(--success); margin-top:2px;")}>deed_145.pdf · تم الرفع</div></div><button className="lr-hover" style={css("height:32px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:12px; cursor:pointer;")}>استبدال</button></div>
                <div style={css("display:flex; align-items:center; gap:14px; padding:16px; border:1px dashed var(--line-hard); border-radius:var(--radius-md);")}><span style={css("color:var(--success);")}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="m9 14 2 2 4-4" /></svg></span><div style={css("flex:1;")}><div style={css("font-size:13.5px; font-weight:600;")}>صورة الهوية <span style={css("color:var(--danger);")}>*</span></div><div className="mono" style={css("font-size:11px; color:var(--success); margin-top:2px;")}>id_copy.jpg · تم الرفع</div></div><button className="lr-hover" style={css("height:32px; padding:0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:12px; cursor:pointer;")}>استبدال</button></div>
                <label className="lr-hover" style={css("display:flex; align-items:center; gap:14px; padding:16px; border:1px dashed var(--line-hard); border-radius:var(--radius-md); cursor:pointer; background:var(--surface-subtle);")}><span style={css("color:var(--ink-subtle);")}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5-5 5 5M12 5v12" /></svg></span><div style={css("flex:1;")}><div style={css("font-size:13.5px; font-weight:600;")}>مخطط الموقع <span style={css("color:var(--danger);")}>*</span></div><div style={css("font-family:var(--font-body); font-size:12px; color:var(--ink-muted); margin-top:2px;")}>اسحب الملف أو انقر للرفع</div></div></label>
              </div>
            </>
          ) : null}

          {step === 4 ? (
            <>
              <h2 style={css("margin:0 0 4px; font-size:17px; font-weight:600;")}>مراجعة وإرسال</h2>
              <p style={css("margin:0 0 18px; font-family:var(--font-body); font-size:13.5px; color:var(--ink-muted);")}>تأكّد من البيانات قبل الإرسال. بعد الإرسال يدخل الطلب طابور التدقيق الأولي.</p>
              <div style={css("border:1px solid var(--line-soft); border-radius:var(--radius-md); overflow:hidden;")}>
                <div style={css("display:flex; justify-content:space-between; padding:13px 16px; border-bottom:1px solid var(--line-soft);")}><span style={css("font-size:13px; color:var(--ink-muted);")}>نوع المعاملة</span><span style={css("font-size:13px; font-weight:600;")}>نقل ملكية</span></div>
                <div style={css("display:flex; justify-content:space-between; padding:13px 16px; border-bottom:1px solid var(--line-soft);")}><span style={css("font-size:13px; color:var(--ink-muted);")}>المُقدِّم</span><span style={css("font-size:13px; font-weight:600;")}>نور أحمد · مواطن</span></div>
                <div style={css("display:flex; justify-content:space-between; padding:13px 16px; border-bottom:1px solid var(--line-soft);")}><span style={css("font-size:13px; color:var(--ink-muted);")}>القطعة</span><span className="mono" style={css("font-size:13px; font-weight:600;")}>145 / حوض 3 / بلوك 12 — الطيرة</span></div>
                <div style={css("display:flex; justify-content:space-between; padding:13px 16px;")}><span style={css("font-size:13px; color:var(--ink-muted);")}>الوثائق</span><span style={css("font-size:13px; font-weight:600; color:var(--success);")}>3 من 3 مرفوعة</span></div>
              </div>
              <label style={css("display:flex; align-items:flex-start; gap:9px; margin-top:16px; font-family:var(--font-body); font-size:12.5px; color:var(--ink-muted); cursor:pointer; line-height:1.5;")}><input type="checkbox" style={css("accent-color:var(--brand-600); width:16px; height:16px; margin-top:2px;")} />أقرّ بصحة البيانات والوثائق المرفقة وأتحمّل المسؤولية القانونية عنها.</label>
            </>
          ) : null}
        </div>
        <div style={css("padding:16px 24px; border-top:1px solid var(--line-soft); display:flex; justify-content:space-between; align-items:center;")}>
          {canPrev ? <button className="lr-hover lr-press" onClick={stepPrev} style={css("height:40px; padding:0 18px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:14px; font-weight:600; cursor:pointer;")}>السابق</button> : <span />}
          {step === 4 ? (
            <button className="lr-press" onClick={submitDone} style={css("height:40px; padding:0 22px; border:1px solid var(--brand-600); border-radius:var(--radius-md); background:var(--brand-600); color:#fff; font-size:14px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:8px;")}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ transform: "scaleX(-1)" }}><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" /></svg>
              إرسال الطلب
            </button>
          ) : (
            <button className="lr-press" onClick={stepNext} style={css("height:40px; padding:0 22px; border:1px solid var(--brand-600); border-radius:var(--radius-md); background:var(--brand-600); color:#fff; font-size:14px; font-weight:600; cursor:pointer;")}>التالي</button>
          )}
        </div>
      </div>
      <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px; position:sticky; top:96px;")}>
        <h3 style={css("margin:0 0 14px; font-size:14px; font-weight:600;")}>مسار المعاملة</h3>
        <div style={css("display:flex; flex-direction:column; gap:0;")}>
          <TimelineDot label="تقديم الطلب" sub="أنت هنا" active />
          <TimelineDot label="التدقيق الأولي" />
          <TimelineDot label="المساحة الميدانية" />
          <TimelineDot label="المراجعة القانونية" />
          <TimelineDot label="إصدار السند" last />
        </div>
        <div style={css("margin-top:18px; padding:13px; background:var(--surface-subtle); border-radius:var(--radius-md); font-family:var(--font-body); font-size:12px; color:var(--ink-muted); line-height:1.55;")}>متوسط زمن إنجاز هذا النوع من المعاملات <span className="mono" style={css("color:var(--ink); font-weight:600;")}>14 يوماً</span>.</div>
      </div>
    </div>
  );
}

function TimelineDot({ label, sub, active = false, last = false }: { label: string; sub?: string; active?: boolean; last?: boolean }) {
  return (
    <div style={css("display:flex; gap:11px;")}>
      <div style={css("display:flex; flex-direction:column; align-items:center;")}>
        <span style={css(`width:10px; height:10px; border-radius:9999px; background:${active ? "var(--brand-600)" : "var(--surface-sunken)"};`)} />
        {!last ? <span style={css("width:2px; flex:1; background:var(--line-hard);")} /> : null}
      </div>
      <div style={css(last ? "" : "padding-bottom:16px;")}>
        <div style={css(`font-size:12.5px; font-weight:600; ${active ? "" : "color:var(--ink-muted);"}`)}>{label}</div>
        {sub ? <div style={css("font-family:var(--font-body); font-size:11.5px; color:var(--ink-subtle);")}>{sub}</div> : null}
      </div>
    </div>
  );
}

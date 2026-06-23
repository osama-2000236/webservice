import { useParams } from "react-router-dom";
import { BrandMark } from "../components/AppShell";
import { css } from "../lib/css";
import { APPS, byId, PTYPE, ZONES } from "../lib/data";
import { decorate } from "../lib/decorate";
import { reportUrl } from "../lib/api";

function QrMatrix({ code, size = 92 }: { code: string; size?: number }) {
  const n = 11;
  let h = 2166136261;
  for (let i = 0; i < code.length; i++) {
    h ^= code.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const cell = size / n;
  const rects: React.ReactNode[] = [];
  const finder = (gx: number, gy: number) =>
    [0, 1, 2, 3, 4, 5, 6].forEach((r) =>
      [0, 1, 2, 3, 4, 5, 6].forEach((c) => {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        if (edge || core) rects.push(<rect key={`f${gx}${gy}${r}${c}`} x={(gx + c) * cell} y={(gy + r) * cell} width={cell} height={cell} fill="var(--ink)" />);
      })
    );
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const inFinder = (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
      if (inFinder) continue;
      const bit = (Math.imul(h ^ (x * 73 + y * 131), 2654435761) >>> 28) & 1;
      if (bit) rects.push(<rect key={`d${x}${y}`} x={x * cell} y={y * cell} width={cell} height={cell} fill="var(--ink)" />);
    }
  }
  finder(0, 0);
  finder(n - 7, 0);
  finder(0, n - 7);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ borderRadius: 6, border: "1px solid var(--line-hard)", background: "#fff" }} role="img" aria-label={`رمز تحقق ${code}`}>
      {rects}
    </svg>
  );
}

export function Certificate() {
  const { id } = useParams();
  const issued = APPS.find((a) => a.status === "certificate_issued");
  const certApp = decorate(byId(id || issued?.id || "LRMIS-2026-0004"));
  const cert = certApp.cert || { id: "CERT-RM-2026-0188", issued: "14 حزيران 2026", code: "8F2A-91KD-77QX" };

  return (
    <div className="lr-screen" style={css("max-width:840px; margin:0 auto;")}>
      <div style={css("display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;")}>
        <div style={css("display:flex; align-items:center; gap:10px;")}><span style={css(certApp.badgeStyle)}>{certApp.statusAr}</span><span className="mono" style={css("font-size:12px; color:var(--ink-subtle);")}>{cert.id}</span></div>
        <div style={css("display:flex; gap:10px;")}>
          <button className="lr-hover lr-press" onClick={() => window.print()} style={css("height:38px; padding:0 16px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:13px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:7px;")}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" /></svg>طباعة</button>
          <a className="lr-press" href={reportUrl("pdf")} target="_blank" rel="noreferrer" style={css("height:38px; padding:0 16px; border:1px solid var(--brand-600); border-radius:var(--radius-md); background:var(--brand-600); color:#fff; font-size:13px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:7px;")}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3" /><path d="M7 11l5 5 5-5M12 16V4" /></svg>تنزيل PDF</a>
        </div>
      </div>
      <div style={css("background:var(--surface); border:1px solid var(--line-hard); border-radius:var(--radius-md); box-shadow:var(--shadow-pop); overflow:hidden; position:relative;")}>
        <div style={css("height:6px; background:linear-gradient(90deg, var(--brand-700), var(--brand-500), var(--brand-300));")} />
        <div style={css("padding:36px 44px 0; display:flex; align-items:center; justify-content:space-between; border-bottom:2px solid var(--brand-700); padding-bottom:22px;")}>
          <div style={css("display:flex; align-items:center; gap:14px;")}>
            <BrandMark size={50} />
            <div><div style={css("font-size:17px; font-weight:700;")}>دولة فلسطين · سلطة الأراضي</div><div style={css("font-family:var(--font-body); font-size:13px; color:var(--ink-muted); margin-top:2px;")}>مديرية تسجيل أراضي رام الله والبيرة</div></div>
          </div>
          <div className="mono" style={css("text-align:end; font-size:11px; color:var(--ink-subtle); line-height:1.7;")}>{cert.id}<br />{cert.issued}</div>
        </div>
        <div style={css("text-align:center; padding:30px 0 24px;")}>
          <div style={css("font-size:24px; font-weight:700; letter-spacing:-.01em;")}>سند تسجيل عقاري</div>
          <div style={css("font-family:var(--font-body); font-size:14px; color:var(--ink-muted); margin-top:6px;")}>شهادة قيد ملكية رسمية صادرة عن السجل العقاري</div>
        </div>
        <div style={css("padding:0 44px 30px;")}>
          <div style={css("background:var(--surface-muted); border:1px solid var(--line-soft); border-radius:var(--radius-md); padding:24px; display:grid; grid-template-columns:1fr 1fr; gap:22px 32px;")}>
            <Field label="المالك المسجَّل" value={certApp.applicant.name} />
            <Field label="رقم الهوية" value={certApp.applicant.nid} mono />
            <Field label="رقم القطعة / الحوض" value={`${certApp.parcel.n} / ${certApp.parcel.basin}`} mono />
            <Field label="رقم البلوك" value={certApp.parcel.block} mono />
            <Field label="المنطقة" value={ZONES[certApp.parcel.zone]} />
            <div><div style={css("font-family:var(--font-body); font-size:12px; color:var(--ink-subtle); margin-bottom:5px;")}>نوع الاستعمال / المساحة</div><div style={css("font-size:15px; font-weight:600;")}>{PTYPE[certApp.parcel.use]} · <span className="mono">{certApp.parcel.area}</span> م²</div></div>
          </div>
          <div style={css("display:flex; align-items:center; gap:20px; margin-top:26px; padding-top:24px; border-top:1px dashed var(--line-hard);")}>
            <QrMatrix code={cert.code} />
            <div style={css("flex:1;")}>
              <div style={css("font-family:var(--font-body); font-size:12.5px; color:var(--ink-muted); line-height:1.6;")}>للتحقق من صحة هذا السند، امسح رمز الاستجابة أو أدخل رمز التحقق على بوابة سلطة الأراضي.</div>
              <div className="mono" style={css("font-size:14px; font-weight:600; margin-top:8px; letter-spacing:.08em;")}>رمز التحقق: {cert.code}</div>
            </div>
            <div style={css("text-align:center;")}>
              <div style={css("width:96px; height:96px; border-radius:9999px; border:2.5px solid var(--brand-600); color:var(--brand-700); display:flex; flex-direction:column; align-items:center; justify-content:center; transform:rotate(-12deg);")}>
                <span style={css("font-size:10px; font-weight:600;")}>سلطة الأراضي</span><span style={css("font-size:13px; font-weight:700;")}>معتمد</span><span className="mono" style={css("font-size:8px;")}>RM · 2026</span>
              </div>
            </div>
          </div>
          <div style={css("display:flex; justify-content:space-between; margin-top:30px; padding-top:22px;")}>
            <div style={css("text-align:center;")}><div style={css("width:150px; border-top:1px solid var(--ink); padding-top:7px; font-family:var(--font-body); font-size:12px; color:var(--ink-muted);")}>أمين السجل العقاري</div><div className="mono" style={css("font-size:11px; color:var(--ink-subtle); margin-top:3px;")}>REG-RM-09</div></div>
            <div style={css("text-align:center;")}><div style={css("width:150px; border-top:1px solid var(--ink); padding-top:7px; font-family:var(--font-body); font-size:12px; color:var(--ink-muted);")}>مدير المديرية</div><div className="mono" style={css("font-size:11px; color:var(--ink-subtle); margin-top:3px;")}>رام الله والبيرة</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div style={css("font-family:var(--font-body); font-size:12px; color:var(--ink-subtle); margin-bottom:5px;")}>{label}</div>
      <div className={mono ? "mono" : undefined} style={css("font-size:15px; font-weight:600;")}>{value}</div>
    </div>
  );
}

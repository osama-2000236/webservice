import { useNavigate } from "react-router-dom";
import { BrandMark } from "../components/AppShell";
import { css } from "../lib/css";
import { iconSvg } from "../lib/icons";
import { PATHS, ROLE_HOME } from "../lib/routes";
import { useSession } from "../lib/session";
import type { RoleKey } from "../lib/types";

interface Persona {
  key: RoleKey;
  title: string;
  code: string;
  icon: string;
  desc: string;
  sample: string;
}

const PERSONAS: Persona[] = [
  { key: "applicant", title: "مواطن", code: "APPLICANT", icon: "user", desc: "قدّم طلبات التسجيل، ارفع الوثائق، تتبّع الحالة واستلم السند.", sample: "نور أحمد · حي الطيرة" },
  { key: "registrar", title: "أمين السجل / موظف", code: "STAFF", icon: "staff", desc: "دقّق الطلبات، أدِر سير العمل، راجع قانونياً وأصدر السندات.", sample: "REG-RM-09 · رام الله" },
  { key: "surveyor", title: "مسّاح", code: "SURVEYOR", icon: "survey", desc: "استلم مهام المساحة الميدانية، سجّل الحدود وارفع التقرير.", sample: "SURV-RM-04 · فريق المساحة أ" },
  { key: "admin", title: "مدير النظام", code: "ADMIN", icon: "chart", desc: "لوحات الأداء، التحليلات، الخريطة الجغرافية والتقارير.", sample: "وصول كامل · كل الأحياء" },
];

export function Login() {
  const { setRole } = useSession();
  const navigate = useNavigate();

  const pick = (key: RoleKey) => {
    setRole(key);
    navigate(PATHS[ROLE_HOME[key]]);
    window.scrollTo?.(0, 0);
  };

  return (
    <div className="lr-screen" style={css("min-height:100vh; display:flex; align-items:center; justify-content:center; padding:56px 24px; background:radial-gradient(120% 130% at 50% -10%, #fbfaf6 0%, var(--surface-muted) 52%, #efece2 100%);")}>
      <div style={css("width:100%; max-width:940px;")}>
        <div style={css("display:flex; flex-direction:column; align-items:center; gap:16px; margin-bottom:36px;")}>
          <BrandMark size={52} />
          <div style={css("text-align:center;")}>
            <div style={css("font-size:27px; font-weight:700; letter-spacing:-.015em;")}>نظام إدارة تسجيل الأراضي</div>
            <div className="mono" style={css("font-size:12px; color:var(--ink-subtle); letter-spacing:.08em; margin-top:6px;")}>LRMIS · LAND AUTHORITY · رام الله</div>
          </div>
          <div style={css("font-family:var(--font-body); font-size:15.5px; color:var(--ink-muted); line-height:1.65; max-width:560px; text-align:center;")}>
            اختر دورك للدخول إلى المنصّة. كل دور يفتح الواجهات وسير العمل الخاصة به ضمن دورة تسجيل الأراضي.
          </div>
        </div>
        <div style={css("display:grid; grid-template-columns:repeat(2,1fr); gap:16px;")}>
          {PERSONAS.map((p) => (
            <button key={p.key} className="lr-cardh lr-press" onClick={() => pick(p.key)} style={css("text-align:start; cursor:pointer; background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:22px; display:flex; gap:15px; align-items:flex-start;")}>
              <span style={css("flex-shrink:0; width:46px; height:46px; border-radius:var(--radius-md); background:var(--brand-50); color:var(--brand-700); display:inline-flex; align-items:center; justify-content:center; padding:11px;")} dangerouslySetInnerHTML={{ __html: iconSvg(p.icon) }} />
              <span style={css("display:block; flex:1; min-width:0;")}>
                <span style={css("display:flex; align-items:center; gap:8px;")}>
                  <span style={css("font-size:17px; font-weight:600;")}>{p.title}</span>
                  <span className="mono" style={css("font-size:10px; color:var(--brand-700); background:var(--brand-50); padding:2px 7px; border-radius:9999px;")}>{p.code}</span>
                </span>
                <span style={css("display:block; font-family:var(--font-body); font-size:13.5px; color:var(--ink-muted); line-height:1.55; margin-top:6px;")}>{p.desc}</span>
                <span style={css("display:block; font-size:11.5px; color:var(--ink-subtle); margin-top:10px;")}>{p.sample}</span>
              </span>
              <span style={css("flex-shrink:0; color:var(--ink-subtle); align-self:center;")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ transform: "scaleX(-1)" }}><path d="m9 18 6-6-6-6" /></svg>
              </span>
            </button>
          ))}
        </div>
        <div className="mono" style={css("text-align:center; font-size:11px; color:var(--ink-subtle); margin-top:32px; letter-spacing:.04em;")}>
          FastAPI · MongoDB · React · workflow state-machine · GeoJSON · Leaflet/OSM
        </div>
      </div>
    </div>
  );
}

import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { css } from "../lib/css";
import { ROLES } from "../lib/data";
import { Icon, iconSvg } from "../lib/icons";
import { DETAIL_ROUTES, navGroupsFor, PATHS, TITLES } from "../lib/routes";
import { useSession } from "../lib/session";

export function routeNameFromPath(pathname: string): string {
  if (pathname.startsWith("/portal/submit")) return "app_submit";
  if (pathname.startsWith("/portal/track")) return "app_track";
  if (pathname.startsWith("/portal/certificate")) return "app_certificate";
  if (pathname.startsWith("/portal")) return "app_dashboard";
  if (pathname.startsWith("/staff/applications/")) return "staff_details";
  if (pathname.startsWith("/staff/applications")) return "staff_manage";
  if (pathname.startsWith("/staff/review")) return "registrar_review";
  if (pathname.startsWith("/staff")) return "staff_dashboard";
  if (pathname.match(/^\/survey\/.+/)) return "surveyor_execute";
  if (pathname.startsWith("/survey")) return "surveyor_tasks";
  if (pathname.startsWith("/map")) return "map";
  if (pathname.startsWith("/analytics")) return "analytics";
  return "app_dashboard";
}

export function AppShell() {
  const { role, setRole } = useSession();
  const location = useLocation();
  const navigate = useNavigate();

  if (!role) {
    return <Navigate to="/" replace />;
  }

  const RC = ROLES[role];
  const routeName = routeNameFromPath(location.pathname);
  const navGroups = navGroupsFor(role);
  const [pageTitle, pageSubtitle] = TITLES[routeName] || ["", ""];
  const canBack = DETAIL_ROUTES.has(routeName);
  const showNewBtn = role === "applicant";

  const goRoute = (name: string) => {
    navigate(PATHS[name]);
    window.scrollTo?.(0, 0);
  };
  const goBack = () => {
    if (role === "applicant") goRoute("app_track");
    else if (routeName === "surveyor_execute") goRoute("surveyor_tasks");
    else goRoute("staff_manage");
  };
  const logout = () => {
    setRole(null);
    navigate("/", { replace: true });
  };

  return (
    <div className="lr-shell" style={css("display:flex; min-height:100vh;")}>
      <aside className="lr-sidebar" style={css("width:268px; flex-shrink:0; background:var(--surface); border-inline-start:1px solid var(--line-soft); position:sticky; top:0; height:100vh; overflow-y:auto; display:flex; flex-direction:column;")}>
        <div style={css("padding:18px 18px 14px; display:flex; align-items:center; gap:11px; border-bottom:1px solid var(--line-soft);")}>
          <BrandMark size={34} />
          <div>
            <div style={css("font-size:15px; font-weight:700; line-height:1.2;")}>سلطة الأراضي</div>
            <div className="mono" style={css("font-size:10px; color:var(--ink-subtle); letter-spacing:.08em;")}>LRMIS · رام الله</div>
          </div>
        </div>
        <nav className="lr-nav" style={css("padding:8px 12px; flex:1;")}>
          {navGroups.map((g) => (
            <div key={g.label} style={css("margin-bottom:4px;")}>
              <div style={css("font-size:10.5px; font-weight:600; letter-spacing:.06em; color:var(--ink-subtle); padding:14px 10px 6px;")}>{g.label}</div>
              {g.items.map((n) => {
                const active = n.route === routeName || (routeName === "staff_details" && n.route === "staff_manage");
                const style =
                  "width:100%; display:flex; align-items:center; gap:11px; padding:9px 11px; margin-bottom:2px; border:none; border-radius:var(--radius-md); cursor:pointer; font-size:13.5px; font-weight:" +
                  (active ? "600" : "500") +
                  "; background:" + (active ? "var(--brand-50)" : "transparent") +
                  "; color:" + (active ? "var(--brand-700)" : "var(--ink-muted)") + ";";
                return (
                  <button key={n.route} className="lr-hover" onClick={() => goRoute(n.route)} style={css(style)}>
                    <span style={css("display:inline-flex; width:18px; height:18px; flex-shrink:0;")} dangerouslySetInnerHTML={{ __html: iconSvg(n.icon) }} />
                    <span style={css("flex:1; text-align:start;")}>{n.label}</span>
                    {n.badge ? (
                      <span className="mono" style={css("font-size:10px; font-weight:600; background:var(--accent-600); color:#fff; min-width:18px; height:18px; padding:0 5px; border-radius:9999px; display:inline-flex; align-items:center; justify-content:center;")}>{n.badge}</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <div style={css("padding:13px 16px; border-top:1px solid var(--line-soft); display:flex; align-items:center; gap:10px;")}>
          <span style={css(`width:36px; height:36px; border-radius:9999px; background:${RC.avatarBg}; color:${RC.avatarFg}; display:inline-flex; align-items:center; justify-content:center; font-weight:600; font-size:13.5px; flex-shrink:0;`)}>{RC.initials}</span>
          <div style={css("flex:1; min-width:0;")}>
            <div style={css("font-size:13.5px; font-weight:600; line-height:1.3; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;")}>{RC.name}</div>
            <div style={css("font-size:11px; color:var(--ink-subtle); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;")}>{RC.roleLabel}</div>
          </div>
          <button className="lr-hover lr-press" onClick={logout} title="تبديل الدور" style={css("width:32px; height:32px; border-radius:var(--radius-md); border:1px solid var(--line-soft); background:var(--surface); color:var(--ink-muted); cursor:pointer; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0;")}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></svg>
          </button>
        </div>
      </aside>

      <main className="lr-main" style={css("flex:1; min-width:0; display:flex; flex-direction:column;")}>
        <header className="lr-header" style={css("position:sticky; top:0; z-index:20; background:rgba(250,249,245,.86); backdrop-filter:blur(10px); border-bottom:1px solid var(--line-soft); padding:15px 30px; display:flex; align-items:center; gap:16px;")}>
          <div style={css("flex:1; min-width:0;")}>
            <div style={css("display:flex; align-items:center; gap:9px;")}>
              {canBack ? (
                <button className="lr-hover lr-press" onClick={goBack} style={css("width:30px; height:30px; border-radius:var(--radius-md); border:1px solid var(--line-soft); background:var(--surface); color:var(--ink-muted); cursor:pointer; display:inline-flex; align-items:center; justify-content:center;")}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ transform: "scaleX(-1)" }}><path d="m9 18 6-6-6-6" /></svg>
                </button>
              ) : null}
              <h1 style={css("margin:0; font-size:21px; font-weight:600; letter-spacing:-.01em;")}>{pageTitle}</h1>
            </div>
            <p style={css("margin:3px 0 0; font-family:var(--font-body); font-size:13.5px; color:var(--ink-muted);")}>{pageSubtitle}</p>
          </div>
          <div className="lr-header-actions" style={css("display:flex; align-items:center; gap:10px; flex-shrink:0;")}>
            <div style={css("position:relative; display:flex; align-items:center;")}>
              <span style={css("position:absolute; inset-inline-start:11px; color:var(--ink-subtle); display:inline-flex;")}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
              </span>
              <input className="lr-search" placeholder="ابحث برقم الطلب أو القطعة…" style={css("height:38px; width:230px; padding:0 36px 0 12px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:13px; outline:none;")} />
            </div>
            <button className="lr-hover lr-press" title="الإشعارات" style={css("position:relative; width:38px; height:38px; border-radius:var(--radius-md); border:1px solid var(--line-soft); background:var(--surface); color:var(--ink-muted); cursor:pointer; display:inline-flex; align-items:center; justify-content:center;")}>
              <Icon name="bell" />
              <span style={css("position:absolute; top:7px; inset-inline-end:8px; width:7px; height:7px; border-radius:9999px; background:var(--accent-600); border:1.5px solid var(--surface);")} />
            </button>
            {showNewBtn ? (
              <button className="lr-press" onClick={() => goRoute("app_submit")} style={css("display:inline-flex; align-items:center; gap:7px; height:38px; padding:0 16px; border-radius:var(--radius-md); border:1px solid var(--brand-600); background:var(--brand-600); color:#fff; font-weight:600; font-size:13.5px; cursor:pointer;")}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14" /></svg>
                طلب جديد
              </button>
            ) : null}
          </div>
        </header>
        <div className="lr-content" style={css("flex:1; padding:28px 30px 56px; max-width:1280px; width:100%;")}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#526030" />
      <path d="M7 17V7M7 12c3 0 5-1.5 5-4s-2-3-4-3M12 17l5-10M14 17h3" stroke="#fff" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

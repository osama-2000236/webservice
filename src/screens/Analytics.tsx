import { KpiCard } from "../components/primitives";
import { css } from "../lib/css";
import { kpiAnalytics, monthsCert, statusBars, surveyorWorkload, zoneBars } from "../lib/decorate";
import { reportUrl } from "../lib/api";

export function Analytics() {
  const kpis = kpiAnalytics();
  const bars = statusBars();
  const months = monthsCert();
  const zones = zoneBars();
  const workload = surveyorWorkload();

  return (
    <div className="lr-screen">
      <div style={css("display:flex; align-items:center; justify-content:space-between; margin-bottom:18px;")}>
        <div style={css("display:flex; gap:8px;")}>
          <span className="mono" style={css("font-size:12px; padding:7px 14px; border-radius:9999px; background:var(--brand-600); color:#fff; font-weight:600;")}>2026</span>
          <span className="mono" style={css("font-size:12px; padding:7px 14px; border-radius:9999px; background:var(--surface); border:1px solid var(--line-hard); color:var(--ink-muted); font-weight:600;")}>الربع الثاني</span>
        </div>
        <div style={css("display:flex; gap:10px;")}>
          <a className="lr-hover lr-press" href={reportUrl("csv")} target="_blank" rel="noreferrer" style={css("height:38px; padding:0 15px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:13px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:7px;")}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3" /><path d="M7 11l5 5 5-5M12 16V4" /></svg>CSV</a>
          <a className="lr-hover lr-press" href={reportUrl("pdf")} target="_blank" rel="noreferrer" style={css("height:38px; padding:0 15px; border:1px solid var(--line-hard); border-radius:var(--radius-md); background:var(--surface); font-size:13px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:7px;")}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>تقرير PDF</a>
        </div>
      </div>
      <div style={css("display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:20px;")}>
        {kpis.map((k) => <KpiCard key={k.label} kpi={k} />)}
      </div>
      <div style={css("display:grid; grid-template-columns:1.3fr 1fr; gap:20px; margin-bottom:20px; align-items:start;")}>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px 24px;")}>
          <h3 style={css("margin:0 0 18px; font-size:15px; font-weight:600;")}>الطلبات حسب الحالة</h3>
          <div style={css("display:flex; flex-direction:column; gap:13px;")}>
            {bars.map((b) => (
              <div key={b.label} style={css("display:flex; align-items:center; gap:12px;")}>
                <span style={css("width:96px; flex-shrink:0; font-size:12px; color:var(--ink-muted); text-align:start;")}>{b.label}</span>
                <div style={css("flex:1; height:18px; background:var(--surface-subtle); border-radius:9999px; overflow:hidden;")}><div style={css(`height:100%; width:${b.pct}%; background:${b.color}; border-radius:9999px; transition:width .5s var(--ease-standard);`)} /></div>
                <span className="mono" style={css("width:22px; font-size:13px; font-weight:600; text-align:end;")}>{b.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px 24px;")}>
          <h3 style={css("margin:0 0 18px; font-size:15px; font-weight:600;")}>السندات الصادرة شهرياً</h3>
          <div style={css("display:flex; align-items:flex-end; justify-content:space-between; gap:12px; height:150px; padding-top:10px;")}>
            {months.map((m) => (
              <div key={m.m} style={css("flex:1; display:flex; flex-direction:column; align-items:center; gap:8px; height:100%; justify-content:flex-end;")}>
                <span className="mono" style={css("font-size:12px; font-weight:600;")}>{m.v}</span>
                <div style={css(`width:100%; max-width:42px; height:${m.h}%; background:linear-gradient(180deg, var(--brand-500), var(--brand-700)); border-radius:6px 6px 0 0; min-height:6px;`)} />
                <span style={css("font-family:var(--font-body); font-size:11px; color:var(--ink-muted);")}>{m.m}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={css("display:grid; grid-template-columns:1fr 1.3fr; gap:20px; align-items:start;")}>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:20px 24px;")}>
          <h3 style={css("margin:0 0 18px; font-size:15px; font-weight:600;")}>الطلبات حسب الحي</h3>
          <div style={css("display:flex; flex-direction:column; gap:15px;")}>
            {zones.map((z) => (
              <div key={z.code}>
                <div style={css("display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;")}><span style={css("font-size:12.5px; font-weight:500;")}>{z.label}</span><span className="mono" style={css("font-size:12.5px; font-weight:600;")}>{z.value}</span></div>
                <div style={css("height:10px; background:var(--surface-subtle); border-radius:9999px; overflow:hidden;")}><div style={css(`height:100%; width:${z.pct}%; background:${z.color}; border-radius:9999px;`)} /></div>
              </div>
            ))}
          </div>
        </div>
        <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
          <div style={css("padding:16px 24px; border-bottom:1px solid var(--line-soft);")}><h3 style={css("margin:0; font-size:15px; font-weight:600;")}>حِمل المساحين</h3></div>
          <table style={css("width:100%; border-collapse:collapse;")}>
            <thead><tr style={css("background:var(--surface-muted);")}><th style={css("text-align:start; padding:11px 24px; font-size:11px; font-weight:600; color:var(--ink-subtle);")}>المساح</th><th style={css("text-align:start; padding:11px 14px; font-size:11px; font-weight:600; color:var(--ink-subtle);")}>التغطية</th><th style={css("text-align:start; padding:11px 24px; font-size:11px; font-weight:600; color:var(--ink-subtle);")}>الحِمل</th></tr></thead>
            <tbody>
              {workload.map((s) => (
                <tr key={s.code} style={css("border-top:1px solid var(--line-soft);")}>
                  <td style={css("padding:13px 24px;")}><div style={css("font-size:13px; font-weight:600;")}>{s.name}</div><div className="mono" style={css("font-size:10.5px; color:var(--ink-subtle); margin-top:2px;")}>{s.code}</div></td>
                  <td style={css("padding:13px 14px; font-size:12px; color:var(--ink-muted);")}>{s.zone}</td>
                  <td style={css("padding:13px 24px;")}><div style={css("display:flex; align-items:center; gap:9px;")}><div style={css("flex:1; height:8px; background:var(--surface-subtle); border-radius:9999px; overflow:hidden; min-width:60px;")}><div style={css(`height:100%; width:${s.pct}%; background:var(--brand-600); border-radius:9999px;`)} /></div><span className="mono" style={css("font-size:11.5px; font-weight:600; white-space:nowrap;")}>{s.active}/{s.max}</span></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

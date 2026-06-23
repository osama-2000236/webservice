import { css } from "../lib/css";
import type { DecoratedEvent } from "../lib/decorate";
import { iconSvg } from "../lib/icons";

export function StatusBadge({ style, children }: { style: string; children: React.ReactNode }) {
  return <span style={css(style)}>{children}</span>;
}

export function WorkflowTimeline({ events, compact = false }: { events: DecoratedEvent[]; compact?: boolean }) {
  return (
    <div style={css("display:flex; flex-direction:column;")}>
      {events.map((e, i) => (
        <div key={i} style={css("display:flex; gap:13px;")}>
          <div style={css("display:flex; flex-direction:column; align-items:center;")}>
            <span style={css(`width:${compact ? "11px" : "13px"}; height:${compact ? "11px" : "13px"}; border-radius:9999px; background:${e.dot}; ${compact ? "" : "box-shadow:0 0 0 4px var(--surface), 0 0 0 5px var(--line-soft);"} flex-shrink:0; margin-top:${compact ? "3px" : "2px"};`)} />
            <span style={css(`width:2px; flex:1; min-height:${compact ? "20px" : "26px"}; background:var(--line-soft);`)} />
          </div>
          <div style={css(`padding-bottom:${compact ? "18px" : "22px"};`)}>
            <div style={css(`font-size:${compact ? "13px" : "13.5px"}; font-weight:600;`)}>{e.ar}</div>
            <div className="mono" style={css(`font-size:${compact ? "10.5px" : "11px"}; color:var(--ink-subtle); margin-top:${compact ? "2px" : "3px"};`)}>{e.at} · {e.by}</div>
            {e.hasNote ? (
              <div style={css(`font-family:var(--font-body); font-size:12.5px; color:var(--ink-muted); margin-top:${compact ? "4px" : "5px"}; line-height:1.5;`)}>{e.note}</div>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function KpiCard({ kpi }: { kpi: { label: string; value: string; sub: string; icon: string; iconColor: string; iconBg: string } }) {
  return (
    <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); padding:18px;")}>
      <div style={css("display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;")}>
        <span style={css(`width:38px; height:38px; border-radius:var(--radius-md); background:${kpi.iconBg}; color:${kpi.iconColor}; display:inline-flex; align-items:center; justify-content:center; padding:9px;`)} dangerouslySetInnerHTML={{ __html: iconSvg(kpi.icon) }} />
        <span className="mono" style={css("font-size:11px; color:var(--ink-subtle);")}>{kpi.sub}</span>
      </div>
      <div className="mono" style={css("font-size:30px; font-weight:600; line-height:1;")}>{kpi.value}</div>
      <div style={css("font-size:13px; color:var(--ink-muted); margin-top:6px;")}>{kpi.label}</div>
    </div>
  );
}

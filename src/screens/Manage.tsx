import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { css } from "../lib/css";
import { APPS, TYPES } from "../lib/data";
import { decorate } from "../lib/decorate";

const STATUS_FILTERS: [string, string][] = [
  ["all", "الكل"], ["submitted", "مُقدَّم"], ["survey_required", "بحاجة مساحة"], ["surveyed", "تمّت المساحة"],
  ["legal_review", "مراجعة"], ["approved", "مُعتمَد"], ["under_objection", "اعتراض"], ["rejected", "مرفوض"],
];

export function Manage() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const filtered = APPS.filter(
    (a) => (statusFilter === "all" || a.status === statusFilter) && (typeFilter === "all" || a.type === typeFilter)
  ).map(decorate);

  const typeChips: [string, string][] = [["all", "كل الأنواع"], ...Object.keys(TYPES).map((k) => [k, TYPES[k]] as [string, string])];

  return (
    <div className="lr-screen">
      <div style={css("background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-lg); box-shadow:var(--shadow-card); overflow:hidden;")}>
        <div style={css("padding:16px 20px; border-bottom:1px solid var(--line-soft); display:flex; flex-direction:column; gap:12px;")}>
          <div style={css("display:flex; gap:8px; flex-wrap:wrap;")}>
            {STATUS_FILTERS.map(([k, l]) => (
              <button key={k} onClick={() => setStatusFilter(k)} style={css(`padding:6px 13px; border-radius:9999px; font-size:12.5px; font-weight:600; cursor:pointer; border:1px solid ${statusFilter === k ? "var(--brand-600)" : "var(--line-hard)"}; background:${statusFilter === k ? "var(--brand-600)" : "var(--surface)"}; color:${statusFilter === k ? "#fff" : "var(--ink-muted)"};`)}>{l}</button>
            ))}
          </div>
          <div style={css("display:flex; gap:8px; flex-wrap:wrap; align-items:center;")}>
            <span style={css("font-size:11.5px; color:var(--ink-subtle); font-weight:600;")}>النوع:</span>
            {typeChips.map(([k, l]) => (
              <button key={k} onClick={() => setTypeFilter(k)} style={css(`padding:6px 13px; border-radius:9999px; font-size:12.5px; font-weight:600; cursor:pointer; border:1px solid ${typeFilter === k ? "var(--brand-600)" : "var(--line-hard)"}; background:${typeFilter === k ? "var(--brand-50)" : "var(--surface)"}; color:${typeFilter === k ? "var(--brand-700)" : "var(--ink-muted)"};`)}>{l}</button>
            ))}
          </div>
        </div>
        <div style={css("overflow-x:auto;")}>
          <table style={css("width:100%; border-collapse:collapse; min-width:880px;")}>
            <thead>
              <tr style={css("background:var(--surface-muted);")}>
                {["رقم الطلب", "النوع", "المُقدِّم", "القطعة / الحي", "الحالة", "الأولوية", "آخر تحديث"].map((h, i) => (
                  <th key={h} style={css(`text-align:start; padding:12px ${i === 0 ? "20px" : "14px"}; font-size:11.5px; font-weight:600; color:var(--ink-subtle); border-bottom:1px solid var(--line-soft);`)}>{h}</th>
                ))}
                <th style={css("border-bottom:1px solid var(--line-soft);")} />
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="lr-rowh" onClick={() => navigate("/staff/applications/" + a.id)} style={css("cursor:pointer; border-bottom:1px solid var(--line-soft);")}>
                  <td style={css("padding:14px 20px;")}><span className="mono" style={css("font-size:12.5px; font-weight:600;")}>{a.id}</span></td>
                  <td style={css("padding:14px 14px; font-size:13px;")}>{a.typeAr}</td>
                  <td style={css("padding:14px 14px;")}><div style={css("font-size:13px; font-weight:500;")}>{a.applicant.name}</div><div className="mono" style={css("font-size:10.5px; color:var(--ink-subtle); margin-top:2px;")}>{a.applicant.kindAr}</div></td>
                  <td style={css("padding:14px 14px;")}><span className="mono" style={css("font-size:12.5px;")}>{a.parcel.n}</span> <span style={css("font-size:12px; color:var(--ink-muted);")}>· {a.zoneAr}</span></td>
                  <td style={css("padding:14px 14px;")}><span style={css(a.badgeStyle)}>{a.statusAr}</span></td>
                  <td style={css("padding:14px 14px;")}><span style={css(`font-size:12.5px; font-weight:600; color:${a.prioColor};`)}>{a.prioAr}</span></td>
                  <td style={css("padding:14px 14px;")}><span style={css("font-size:12px; color:var(--ink-muted);")}>{a.updated}</span></td>
                  <td style={css("padding:14px 20px;")}><span style={css("color:var(--ink-subtle);")}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ transform: "scaleX(-1)" }}><path d="m9 18 6-6-6-6" /></svg></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={css("padding:14px 20px; display:flex; align-items:center; justify-content:space-between;")}>
          <span style={css("font-size:12.5px; color:var(--ink-muted);")}>عرض <span className="mono" style={css("font-weight:600; color:var(--ink);")}>{filtered.length}</span> طلب</span>
          <div style={css("display:flex; gap:6px; align-items:center;")}>
            <button className="lr-hover" style={css("width:32px; height:32px; border:1px solid var(--line-hard); border-radius:var(--radius-sm); background:var(--surface); cursor:pointer; color:var(--ink-muted);")}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg></button>
            <button className="mono" style={css("width:32px; height:32px; border:1px solid var(--brand-600); border-radius:var(--radius-sm); background:var(--brand-600); color:#fff; cursor:pointer; font-size:13px; font-weight:600;")}>1</button>
            <button className="lr-hover mono" style={css("width:32px; height:32px; border:1px solid var(--line-hard); border-radius:var(--radius-sm); background:var(--surface); cursor:pointer; font-size:13px; color:var(--ink-muted);")}>2</button>
            <button className="lr-hover" style={css("width:32px; height:32px; border:1px solid var(--line-hard); border-radius:var(--radius-sm); background:var(--surface); cursor:pointer; color:var(--ink-muted);")}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ transform: "scaleX(-1)" }}><path d="m15 18-6-6 6-6" /></svg></button>
          </div>
        </div>
      </div>
    </div>
  );
}

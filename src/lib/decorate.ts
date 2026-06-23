import { APPS, NEXT, PRIO, PTYPE, STATUS, TYPES, ZONES } from "./data";
import type { Application, AppDoc, AppEvent, Tone } from "./types";

export function st(s: string): { ar: string; tone: Tone } {
  return STATUS[s] || { ar: s, tone: "neutral" };
}

export function toneStyle(tone: Tone): { c: string; b: string } {
  const m: Record<string, [string, string]> = {
    neutral: ["var(--ink-muted)", "var(--surface-subtle)"],
    info: ["var(--info)", "var(--info-soft)"],
    success: ["var(--success)", "var(--success-soft)"],
    warning: ["var(--warning)", "var(--warning-soft)"],
    danger: ["var(--danger)", "var(--danger-soft)"],
  };
  const [c, b] = m[tone] || m.neutral;
  return { c, b };
}

export function badge(s: string): string {
  const o = st(s);
  const { c, b } = toneStyle(o.tone);
  return `display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:600; color:${c}; background:${b}; padding:4px 10px; border-radius:9999px; white-space:nowrap;`;
}

export interface DecoratedApp extends Application {
  typeAr: string;
  statusAr: string;
  badgeStyle: string;
  zoneAr: string;
  useAr: string;
  prioAr: string;
  prioColor: string;
  dueAr: string;
  taskState: string;
}

export function decorate(a: Application): DecoratedApp {
  return {
    ...a,
    typeAr: TYPES[a.type],
    statusAr: st(a.status).ar,
    badgeStyle: badge(a.status),
    zoneAr: ZONES[a.parcel.zone],
    useAr: PTYPE[a.parcel.use],
    prioAr: PRIO[a.prio].ar,
    prioColor: PRIO[a.prio].c,
    dueAr: a.status === "survey_required" ? "خلال 3 أيام" : "مكتملة",
    taskState: a.status === "survey_required" ? "مُسندة" : "تمّت المساحة",
  };
}

export interface DecoratedDoc extends AppDoc {
  stAr: string;
  stStyle: string;
  reqAr: string;
}

export function decorDoc(d: AppDoc): DecoratedDoc {
  const M: Record<string, [string, string, string]> = {
    verified: ["موثّقة", "var(--success)", "var(--success-soft)"],
    uploaded: ["مرفوعة", "var(--info)", "var(--info-soft)"],
    pending: ["قيد التدقيق", "var(--warning)", "var(--warning-soft)"],
    rejected: ["مرفوضة", "var(--danger)", "var(--danger-soft)"],
    missing: ["ناقصة", "var(--danger)", "var(--danger-soft)"],
  };
  const [ar, c, b] = M[d.st] || M.pending;
  return {
    ...d,
    stAr: ar,
    stStyle: `font-size:11px; font-weight:600; color:${c}; background:${b}; padding:3px 9px; border-radius:9999px;`,
    reqAr: d.req ? "إلزامية" : "اختيارية",
  };
}

export interface DecoratedEvent extends AppEvent {
  ar: string;
  dot: string;
  hasNote: boolean;
}

export function decorEvent(e: AppEvent): DecoratedEvent {
  const o = st(e.s);
  const { c } = toneStyle(o.tone);
  return { ...e, ar: o.ar, dot: c, hasNote: !!e.note };
}

export interface Transition {
  k: string;
  l: string;
  kind: "primary" | "danger" | "muted";
  style: string;
  reasonRequired: boolean;
}

export function transitionsFor(a: Application): Transition[] {
  const list = NEXT[a.status] || [];
  const sty: Record<string, string> = {
    primary: "flex:1; height:42px; border-radius:var(--radius-md); border:1px solid var(--brand-600); background:var(--brand-600); color:#fff; font-size:13.5px; font-weight:600; cursor:pointer;",
    danger: "height:42px; padding:0 16px; border-radius:var(--radius-md); border:1px solid var(--danger); background:var(--surface); color:var(--danger); font-size:13.5px; font-weight:600; cursor:pointer;",
    muted: "height:42px; padding:0 16px; border-radius:var(--radius-md); border:1px solid var(--line-hard); background:var(--surface); color:var(--ink-muted); font-size:13.5px; font-weight:600; cursor:pointer;",
  };
  return list.map(([k, l, kind]) => ({
    k, l, kind, style: sty[kind],
    reasonRequired: k === "rejected" || k === "on_hold" || k === "missing_documents",
  }));
}

export function nextStates(status: string): string[] {
  return (NEXT[status] || []).map(([k]) => k);
}

export interface Kpi {
  label: string;
  value: string;
  sub: string;
  icon: string;
  tone: string;
  iconColor: string;
  iconBg: string;
}

function decorKpi(k: Omit<Kpi, "iconColor" | "iconBg">): Kpi {
  const M: Record<string, [string, string]> = {
    brand: ["var(--brand-700)", "var(--brand-50)"],
    info: ["var(--info)", "var(--info-soft)"],
    warning: ["var(--warning)", "var(--warning-soft)"],
    success: ["var(--success)", "var(--success-soft)"],
    danger: ["var(--danger)", "var(--danger-soft)"],
  };
  const [c, b] = M[k.tone] || M.brand;
  return { ...k, iconColor: c, iconBg: b };
}

export function kpiApplicant(my: Application[]): Kpi[] {
  const inprog = my.filter((a) => !["certificate_issued", "closed", "rejected"].includes(a.status)).length;
  const action = my.filter((a) => ["missing_documents", "under_objection"].includes(a.status)).length;
  const certs = my.filter((a) => a.status === "certificate_issued").length;
  return [
    { label: "طلباتي", value: String(my.length), sub: "إجمالي", icon: "docs", tone: "brand" },
    { label: "قيد المعالجة", value: String(inprog), sub: "في سير العمل", icon: "track", tone: "info" },
    { label: "بحاجة إجراء", value: String(action), sub: "وثائق/اعتراض", icon: "bell", tone: "warning" },
    { label: "سندات صادرة", value: String(certs), sub: "مكتملة", icon: "cert", tone: "success" },
  ].map(decorKpi);
}

export function kpiStaff(): Kpi[] {
  const pending = APPS.filter((a) => ["submitted", "pre_checked"].includes(a.status)).length;
  const survey = APPS.filter((a) => a.status === "survey_required").length;
  const legal = APPS.filter((a) => ["legal_review", "approved"].includes(a.status)).length;
  const obj = APPS.filter((a) => a.status === "under_objection").length;
  return [
    { label: "بانتظار التدقيق", value: String(pending), sub: "طلبات جديدة", icon: "docs", tone: "brand" },
    { label: "بحاجة مساحة", value: String(survey), sub: "إحالة ميدانية", icon: "survey", tone: "warning" },
    { label: "مراجعة قانونية", value: String(legal), sub: "بانتظار القرار", icon: "gavel", tone: "info" },
    { label: "اعتراضات", value: String(obj), sub: "تحتاج بتّاً", icon: "shield", tone: "danger" },
  ].map(decorKpi);
}

export function kpiAnalytics(): Kpi[] {
  return [
    { label: "إجمالي الطلبات", value: "9", sub: "هذا العام", icon: "docs", tone: "brand" },
    { label: "متوسط زمن المعالجة", value: "14", sub: "يوم", icon: "track", tone: "info" },
    { label: "نسبة الاعتماد", value: "72%", sub: "من المبتوتة", icon: "shield", tone: "success" },
    { label: "طلبات متأخرة", value: "2", sub: "تجاوزت SLA", icon: "bell", tone: "danger" },
  ].map(decorKpi);
}

export function statusBars() {
  const counts: Record<string, number> = {};
  APPS.forEach((a) => (counts[a.status] = (counts[a.status] || 0) + 1));
  const order = ["submitted", "survey_required", "surveyed", "legal_review", "approved", "certificate_issued", "under_objection", "rejected", "missing_documents"];
  const max = Math.max(...order.map((k) => counts[k] || 0), 1);
  return order.map((k) => {
    const v = counts[k] || 0;
    const { c } = toneStyle(st(k).tone);
    return { label: st(k).ar, value: v, pct: Math.round((v / max) * 100), color: c };
  });
}

export function zoneBars() {
  const counts: Record<string, number> = {};
  APPS.forEach((a) => (counts[a.parcel.zone] = (counts[a.parcel.zone] || 0) + 1));
  const ks = Object.keys(ZONES);
  const max = Math.max(...ks.map((k) => counts[k] || 0), 1);
  const cols = ["var(--brand-600)", "var(--brand-400)", "var(--accent-600)"];
  return ks.map((k, i) => ({ label: ZONES[k], code: k, value: counts[k] || 0, pct: Math.round(((counts[k] || 0) / max) * 100), color: cols[i % 3] }));
}

export function monthsCert() {
  const d: [string, number][] = [["شباط", 1], ["آذار", 2], ["نيسان", 2], ["أيار", 4], ["حزيران", 3]];
  const max = Math.max(...d.map((x) => x[1]));
  return d.map(([m, v], i) => ({ m, v, h: Math.round((v / max) * 100), x: i }));
}

export function surveyorWorkload() {
  return [
    { code: "SURV-RM-04", name: "سامي يوسف", zone: "الطيرة، الماصيون", active: 4, max: 8, pct: 50 },
    { code: "SURV-RM-07", name: "ليلى صبري", zone: "عين مصباح", active: 6, max: 8, pct: 75 },
    { code: "SURV-RM-11", name: "عمر خوري", zone: "الطيرة", active: 2, max: 6, pct: 33 },
  ];
}

export function hotspots() {
  return [
    { zone: "حي الطيرة", code: "ZONE-RM-01", count: 4, tone: "danger" },
    { zone: "حي الماصيون", code: "ZONE-RM-02", count: 3, tone: "warning" },
    { zone: "حي عين مصباح", code: "ZONE-RM-03", count: 2, tone: "info" },
  ];
}

export function delayed(): Application[] {
  return APPS.filter((a) => ["survey_required", "under_objection"].includes(a.status));
}

export interface MapParcel {
  n: string;
  zone: string;
  status: string;
  pts: string;
  cx: number;
  cy: number;
  fill: string;
  opacity: number;
  stroke: string;
  sw: number;
  statusAr: string;
  zoneAr: string;
}

const PARCEL_GEO: { n: string; zone: string; status: string; pts: string; cx: number; cy: number }[] = [
  { n: "145", zone: "ZONE-RM-01", status: "legal_review", pts: "14,20 30,16 34,32 18,38", cx: 24, cy: 27 },
  { n: "112", zone: "ZONE-RM-01", status: "approved", pts: "36,15 52,18 50,33 35,32", cx: 43, cy: 24 },
  { n: "98", zone: "ZONE-RM-01", status: "certificate_issued", pts: "54,18 68,22 65,36 51,34", cx: 59, cy: 28 },
  { n: "207", zone: "ZONE-RM-02", status: "survey_required", pts: "16,44 34,40 38,58 20,62", cx: 26, cy: 51 },
  { n: "312", zone: "ZONE-RM-02", status: "under_objection", pts: "40,42 58,45 56,62 39,60", cx: 48, cy: 52 },
  { n: "76", zone: "ZONE-RM-03", status: "surveyed", pts: "60,44 78,42 82,60 64,64", cx: 71, cy: 53 },
  { n: "33", zone: "ZONE-RM-03", status: "submitted", pts: "30,68 50,66 52,84 32,86", cx: 41, cy: 76 },
  { n: "58", zone: "ZONE-RM-03", status: "rejected", pts: "56,66 76,68 74,86 55,84", cx: 65, cy: 76 },
];

export function parcelsMap(selected: string): MapParcel[] {
  return PARCEL_GEO.map((p) => {
    const { c } = toneStyle(st(p.status).tone);
    const on = selected === p.n;
    return { ...p, fill: c, opacity: on ? 0.55 : 0.28, stroke: c, sw: on ? 1.6 : 0.8, statusAr: st(p.status).ar, zoneAr: ZONES[p.zone] };
  });
}

export function selectedParcelData(selected: string) {
  const a = APPS.find((x) => x.parcel.n === selected) || APPS[0];
  return {
    n: a.parcel.n, block: a.parcel.block, basin: a.parcel.basin, zone: ZONES[a.parcel.zone], zoneCode: a.parcel.zone,
    use: PTYPE[a.parcel.use], area: a.parcel.area, status: st(a.status).ar, badgeStyle: badge(a.status),
    appId: a.id, applicant: a.applicant.name, coords: "31.90" + a.parcel.n.slice(-1) + "°N, 35.20" + a.parcel.block + "°E",
  };
}

export function makeKpis(apps: { status: string; objection?: { has_objection: boolean } }[]) {
  return {
    total: apps.length,
    approved: apps.filter((a) => a.status === "approved").length,
    underObjection: apps.filter((a) => a.status === "under_objection" || a.objection?.has_objection).length,
    certificatesIssued: apps.filter((a) => a.status === "certificate_issued").length,
    pending: apps.filter((a) => ["submitted", "pre_checked", "survey_required", "surveyed", "legal_review", "missing_documents", "on_hold"].includes(a.status)).length,
  };
}

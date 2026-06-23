import type { Application, Role, RoleKey, Tone } from "./types";

export const STATUS: Record<string, { ar: string; tone: Tone }> = {
  submitted: { ar: "مُقدَّم", tone: "neutral" },
  pre_checked: { ar: "تدقيق أولي", tone: "info" },
  survey_required: { ar: "بحاجة مساحة", tone: "warning" },
  surveyed: { ar: "تمّت المساحة", tone: "info" },
  legal_review: { ar: "مراجعة قانونية", tone: "info" },
  approved: { ar: "مُعتمَد", tone: "success" },
  certificate_issued: { ar: "صدر السند", tone: "success" },
  closed: { ar: "مُغلَق", tone: "neutral" },
  rejected: { ar: "مرفوض", tone: "danger" },
  on_hold: { ar: "مُعلَّق", tone: "warning" },
  missing_documents: { ar: "وثائق ناقصة", tone: "warning" },
  under_objection: { ar: "قيد اعتراض", tone: "danger" },
};

export const TYPES: Record<string, string> = {
  ownership_transfer: "نقل ملكية",
  first_registration: "تسجيل أولي",
  parcel_subdivision: "إفراز قطعة",
  parcel_merge: "دمج قطع",
  boundary_correction: "تصحيح حدود",
  certificate_request: "طلب سند",
};

export const PRIO: Record<string, { ar: string; c: string }> = {
  normal: { ar: "عادية", c: "var(--ink-muted)" },
  high: { ar: "مرتفعة", c: "var(--warning)" },
  urgent: { ar: "عاجلة", c: "var(--danger)" },
};

export const ZONES: Record<string, string> = {
  "ZONE-RM-01": "حي الطيرة",
  "ZONE-RM-02": "حي الماصيون",
  "ZONE-RM-03": "حي عين مصباح",
};

export const PTYPE: Record<string, string> = {
  residential: "سكني",
  agricultural: "زراعي",
  commercial: "تجاري",
  industrial: "صناعي",
};

export const NEXT: Record<string, [string, string, "primary" | "danger" | "muted"][]> = {
  submitted: [
    ["pre_checked", "اعتماد التدقيق الأولي", "primary"],
    ["missing_documents", "طلب وثائق ناقصة", "muted"],
    ["rejected", "رفض الطلب", "danger"],
  ],
  pre_checked: [
    ["survey_required", "إحالة للمساحة", "primary"],
    ["on_hold", "تعليق", "muted"],
  ],
  survey_required: [
    ["surveyed", "تأكيد إتمام المساحة", "primary"],
    ["on_hold", "تعليق", "muted"],
  ],
  surveyed: [["legal_review", "إحالة للمراجعة القانونية", "primary"]],
  legal_review: [
    ["approved", "اعتماد الطلب", "primary"],
    ["rejected", "رفض", "danger"],
    ["on_hold", "تعليق", "muted"],
  ],
  approved: [["certificate_issued", "إصدار السند", "primary"]],
  under_objection: [
    ["legal_review", "استئناف بعد البتّ بالاعتراض", "primary"],
    ["rejected", "رفض", "danger"],
  ],
  missing_documents: [["pre_checked", "استلام الوثائق ومتابعة", "primary"]],
  certificate_issued: [["closed", "إغلاق المعاملة", "muted"]],
};

export const REASON_REQUIRED = new Set(["rejected", "on_hold", "missing_documents"]);

export const ROLES: Record<RoleKey, Role> = {
  applicant: { name: "نور أحمد", roleLabel: "مواطن · مقدّم طلب", initials: "نأ", avatarBg: "var(--brand-100)", avatarFg: "var(--brand-700)", home: "app_dashboard" },
  registrar: { name: "أمل الزهور", roleLabel: "أمين سجل · REG-RM-09", initials: "أز", avatarBg: "var(--accent-100)", avatarFg: "var(--accent-700)", home: "staff_dashboard" },
  surveyor: { name: "سامي يوسف", roleLabel: "مساح · SURV-RM-04", initials: "سي", avatarBg: "#d9e3c4", avatarFg: "var(--brand-700)", home: "surveyor_tasks" },
  admin: { name: "هبة كنعان", roleLabel: "مدير النظام", initials: "هك", avatarBg: "var(--surface-sunken)", avatarFg: "var(--ink)", home: "analytics" },
};

export const APPS: Application[] = [
  {
    id: "LRMIS-2026-0001", type: "ownership_transfer", status: "legal_review", prio: "normal",
    applicant: { name: "نور أحمد", kind: "citizen", kindAr: "مواطن", nid: "412 998 776", phone: "0599-123-456" },
    parcel: { n: "145", block: "12", basin: "3", zone: "ZONE-RM-01", use: "residential", area: "480" },
    desc: "طلب نقل ملكية للقطعة 145 حوض 3 من الوالد إلى الابن بموجب حجّة هبة موثّقة.",
    surveyor: "SURV-RM-04", registrar: "REG-RM-09", submitted: "12 أيار 2026", updated: "منذ ساعتين",
    docs: [
      { t: "سند الملكية السابق", k: "ownership_deed", req: true, st: "verified" },
      { t: "صورة الهوية", k: "id_copy", req: true, st: "verified" },
      { t: "مخطط الموقع", k: "site_plan", req: true, st: "pending" },
      { t: "براءة ذمة ضريبية", k: "tax_clearance", req: false, st: "uploaded" },
    ],
    events: [
      { s: "submitted", at: "12 أيار · 09:14", by: "نور أحمد", note: "تم تقديم الطلب عبر البوابة" },
      { s: "pre_checked", at: "12 أيار · 11:40", by: "REG-RM-09", note: "اكتملت الوثائق الأساسية" },
      { s: "survey_required", at: "13 أيار · 08:05", by: "REG-RM-09", note: "إحالة للمساحة الميدانية" },
      { s: "surveyed", at: "18 أيار · 14:20", by: "SURV-RM-04", note: "تطابق الحدود مع المخطط، المساحة 480م²" },
      { s: "legal_review", at: "19 أيار · 10:02", by: "REG-RM-09", note: "قيد المراجعة القانونية النهائية" },
    ],
  },
  {
    id: "LRMIS-2026-0002", type: "first_registration", status: "survey_required", prio: "high",
    applicant: { name: "نور أحمد", kind: "citizen", kindAr: "مواطن", nid: "412 998 776", phone: "0599-123-456" },
    parcel: { n: "207", block: "8", basin: "5", zone: "ZONE-RM-02", use: "agricultural", area: "1,200" },
    desc: "تسجيل أولي لقطعة زراعية غير مسجّلة في حوض 5، بناءً على وضع يد ووثائق عثمانية.",
    surveyor: "SURV-RM-04", registrar: "REG-RM-09", submitted: "02 حزيران 2026", updated: "أمس",
    docs: [
      { t: "وثيقة وضع يد", k: "possession_doc", req: true, st: "verified" },
      { t: "صورة الهوية", k: "id_copy", req: true, st: "verified" },
      { t: "إفادة شهود", k: "witness_stmt", req: true, st: "pending" },
      { t: "مخطط أولي", k: "site_plan", req: true, st: "rejected" },
    ],
    events: [
      { s: "submitted", at: "02 حزيران · 13:30", by: "نور أحمد", note: "تم تقديم الطلب" },
      { s: "pre_checked", at: "03 حزيران · 09:10", by: "REG-RM-09", note: "تدقيق أولي مكتمل" },
      { s: "survey_required", at: "03 حزيران · 09:30", by: "النظام", note: "أُسند تلقائياً للمساح SURV-RM-04" },
    ],
  },
  {
    id: "LRMIS-2026-0009", type: "parcel_subdivision", status: "missing_documents", prio: "normal",
    applicant: { name: "نور أحمد", kind: "citizen", kindAr: "مواطن", nid: "412 998 776", phone: "0599-123-456" },
    parcel: { n: "145", block: "12", basin: "3", zone: "ZONE-RM-01", use: "residential", area: "480" },
    desc: "طلب إفراز القطعة 145 إلى قسيمتين سكنيتين متساويتين.",
    surveyor: null, registrar: "REG-RM-09", submitted: "08 حزيران 2026", updated: "منذ 3 أيام",
    docs: [
      { t: "سند الملكية", k: "ownership_deed", req: true, st: "verified" },
      { t: "مخطط الإفراز المقترح", k: "subdiv_plan", req: true, st: "missing" },
      { t: "موافقة البلدية", k: "muni_approval", req: true, st: "missing" },
    ],
    events: [
      { s: "submitted", at: "08 حزيران · 10:00", by: "نور أحمد", note: "تم تقديم الطلب" },
      { s: "missing_documents", at: "08 حزيران · 15:22", by: "REG-RM-09", note: "مطلوب مخطط الإفراز وموافقة البلدية" },
    ],
  },
  {
    id: "LRMIS-2026-0003", type: "parcel_subdivision", status: "submitted", prio: "normal",
    applicant: { name: "شركة البناء الحديث", kind: "company", kindAr: "شركة", nid: "CR-55821", phone: "02-298-7654" },
    parcel: { n: "33", block: "4", basin: "1", zone: "ZONE-RM-03", use: "commercial", area: "2,050" },
    desc: "إفراز قطعة تجارية إلى ثلاث وحدات لمشروع مجمّع تجاري.",
    surveyor: null, registrar: null, submitted: "19 حزيران 2026", updated: "منذ ساعة",
    docs: [
      { t: "السجل التجاري", k: "company_reg", req: true, st: "uploaded" },
      { t: "سند الملكية", k: "ownership_deed", req: true, st: "uploaded" },
      { t: "مخطط الإفراز", k: "subdiv_plan", req: true, st: "pending" },
    ],
    events: [{ s: "submitted", at: "19 حزيران · 08:45", by: "شركة البناء الحديث", note: "بانتظار التدقيق الأولي" }],
  },
  {
    id: "LRMIS-2026-0006", type: "first_registration", status: "surveyed", prio: "high",
    applicant: { name: "رامي عبدالله", kind: "citizen", kindAr: "مواطن", nid: "388 220 145", phone: "0568-777-201" },
    parcel: { n: "76", block: "6", basin: "2", zone: "ZONE-RM-03", use: "residential", area: "640" },
    desc: "تسجيل أولي لقطعة سكنية في عين مصباح.",
    surveyor: "SURV-RM-04", registrar: "REG-RM-09", submitted: "28 أيار 2026", updated: "منذ يومين",
    docs: [
      { t: "وثيقة ملكية", k: "ownership_deed", req: true, st: "verified" },
      { t: "صورة الهوية", k: "id_copy", req: true, st: "verified" },
      { t: "تقرير المساحة", k: "survey_report", req: true, st: "verified" },
    ],
    events: [
      { s: "submitted", at: "28 أيار", by: "رامي عبدالله", note: "" },
      { s: "pre_checked", at: "29 أيار", by: "REG-RM-09", note: "" },
      { s: "survey_required", at: "30 أيار", by: "النظام", note: "" },
      { s: "surveyed", at: "15 حزيران", by: "SURV-RM-04", note: "اكتمل المسح، بانتظار المراجعة" },
    ],
  },
  {
    id: "LRMIS-2026-0008", type: "ownership_transfer", status: "approved", prio: "normal",
    applicant: { name: "مازن خليل", kind: "citizen", kindAr: "مواطن", nid: "401 553 882", phone: "0599-884-110" },
    parcel: { n: "112", block: "9", basin: "4", zone: "ZONE-RM-01", use: "residential", area: "520" },
    desc: "نقل ملكية بموجب بيع موثّق، جاهز لإصدار السند.",
    surveyor: "SURV-RM-04", registrar: "REG-RM-09", submitted: "20 أيار 2026", updated: "منذ ساعة",
    docs: [
      { t: "عقد البيع", k: "sale_contract", req: true, st: "verified" },
      { t: "هوية الطرفين", k: "id_copy", req: true, st: "verified" },
      { t: "براءة ذمة", k: "tax_clearance", req: true, st: "verified" },
    ],
    events: [
      { s: "submitted", at: "20 أيار", by: "مازن خليل", note: "" },
      { s: "legal_review", at: "10 حزيران", by: "REG-RM-09", note: "" },
      { s: "approved", at: "20 حزيران", by: "REG-RM-09", note: "اعتُمد الطلب، جاهز لإصدار السند" },
    ],
  },
  {
    id: "LRMIS-2026-0004", type: "ownership_transfer", status: "certificate_issued", prio: "normal",
    applicant: { name: "خالد منصور", kind: "citizen", kindAr: "مواطن", nid: "377 102 998", phone: "0599-330-221" },
    parcel: { n: "98", block: "2", basin: "2", zone: "ZONE-RM-01", use: "residential", area: "410" },
    desc: "نقل ملكية مكتمل وصدر السند الرسمي.",
    surveyor: "SURV-RM-04", registrar: "REG-RM-09", submitted: "02 أيار 2026", updated: "منذ أسبوع",
    cert: { id: "CERT-RM-2026-0188", issued: "14 حزيران 2026", code: "8F2A-91KD-77QX" },
    docs: [
      { t: "عقد البيع", k: "sale_contract", req: true, st: "verified" },
      { t: "هوية الطرفين", k: "id_copy", req: true, st: "verified" },
    ],
    events: [
      { s: "submitted", at: "02 أيار", by: "خالد منصور", note: "" },
      { s: "approved", at: "10 حزيران", by: "REG-RM-09", note: "" },
      { s: "certificate_issued", at: "14 حزيران", by: "REG-RM-09", note: "صدر السند CERT-RM-2026-0188" },
    ],
  },
  {
    id: "LRMIS-2026-0005", type: "boundary_correction", status: "under_objection", prio: "urgent",
    applicant: { name: "سهى داوود", kind: "citizen", kindAr: "مواطن", nid: "399 871 200", phone: "0567-441-908" },
    parcel: { n: "312", block: "14", basin: "7", zone: "ZONE-RM-02", use: "residential", area: "300" },
    desc: "تسجيل رهن لصالح مصرف، ورد عليه اعتراض من طرف ثالث يدّعي حق ارتفاق.",
    surveyor: null, registrar: "REG-RM-09", submitted: "06 حزيران 2026", updated: "منذ يوم",
    objection: { by: "وليد ناصر", date: "17 حزيران 2026", reason: "وجود حق مرور قديم عبر القطعة غير مثبت في الطلب." },
    docs: [
      { t: "عقد الرهن", k: "mortgage_deed", req: true, st: "verified" },
      { t: "تقييم عقاري", k: "valuation", req: true, st: "verified" },
    ],
    events: [
      { s: "submitted", at: "06 حزيران", by: "سهى داوود", note: "" },
      { s: "pre_checked", at: "07 حزيران", by: "REG-RM-09", note: "" },
      { s: "under_objection", at: "17 حزيران", by: "وليد ناصر", note: "تم تسجيل اعتراض على الطلب" },
    ],
  },
  {
    id: "LRMIS-2026-0007", type: "certificate_request", status: "rejected", prio: "normal",
    applicant: { name: "ليان حسن", kind: "citizen", kindAr: "مواطن", nid: "366 540 112", phone: "0599-220-447" },
    parcel: { n: "58", block: "3", basin: "1", zone: "ZONE-RM-03", use: "agricultural", area: "900" },
    desc: "طلب تصحيح مساحة القيد، رُفض لعدم كفاية الإثبات.",
    surveyor: null, registrar: "REG-RM-09", submitted: "25 أيار 2026", updated: "منذ 5 أيام",
    docs: [
      { t: "طلب التصحيح", k: "correction_req", req: true, st: "verified" },
      { t: "إثبات الخطأ", k: "evidence", req: true, st: "rejected" },
    ],
    events: [
      { s: "submitted", at: "25 أيار", by: "ليان حسن", note: "" },
      { s: "rejected", at: "30 أيار", by: "REG-RM-09", note: "الإثبات غير كافٍ، يُمكن إعادة التقديم" },
    ],
  },
];

export function byId(id: string | undefined): Application {
  return APPS.find((a) => a.id === id) || APPS[0];
}

import type { RoleKey } from "./types";

export const PATHS: Record<string, string> = {
  app_dashboard: "/portal",
  app_submit: "/portal/submit",
  app_track: "/portal/track",
  app_certificate: "/portal/certificate",
  staff_dashboard: "/staff",
  staff_manage: "/staff/applications",
  staff_details: "/staff/applications",
  registrar_review: "/staff/review",
  surveyor_tasks: "/survey",
  surveyor_execute: "/survey",
  map: "/map",
  analytics: "/analytics",
};

export const TITLES: Record<string, [string, string]> = {
  app_dashboard: ["لوحتي", "نظرة عامة على طلباتك وآخر التحديثات"],
  app_submit: ["تقديم طلب جديد", "عبّئ بيانات الطلب وارفع الوثائق المطلوبة"],
  app_track: ["تتبّع الطلبات", "تابع حالة طلباتك ومسار سير العمل"],
  app_certificate: ["سند الملكية", "السند الرسمي الصادر عن سلطة الأراضي"],
  staff_dashboard: ["لوحة العمل", "مؤشرات الأداء وطابور المعاملات"],
  staff_manage: ["إدارة الطلبات", "جدول شامل للطلبات مع التصفية والفرز"],
  staff_details: ["تفاصيل الطلب", "بيانات المعاملة وإجراءات سير العمل"],
  registrar_review: ["المراجعة القانونية", "اعتماد الطلبات واتخاذ القرار النهائي"],
  surveyor_tasks: ["مهام المساحة", "المهام المُسندة إليك ميدانياً"],
  surveyor_execute: ["تنفيذ مهمة مساحة", "تسجيل الحدود والمساحة ورفع التقرير"],
  map: ["الخريطة الحيّة", "عرض القطع والأحواض ونقاط الضغط جغرافياً"],
  analytics: ["لوحة التحليلات", "مؤشرات الأداء والتقارير القابلة للتصدير"],
};

export const DETAIL_ROUTES = new Set(["staff_details", "registrar_review", "surveyor_execute", "app_certificate"]);

export const ROLE_HOME: Record<RoleKey, string> = {
  applicant: "app_dashboard",
  registrar: "staff_dashboard",
  surveyor: "surveyor_tasks",
  admin: "analytics",
};

export interface NavItem {
  route: string;
  label: string;
  icon: string;
  badge?: string;
}
export interface NavGroup {
  label: string;
  items: NavItem[];
}

export function navGroupsFor(role: RoleKey): NavGroup[] {
  if (role === "applicant") {
    return [
      {
        label: "البوابة",
        items: [
          { route: "app_dashboard", label: "لوحتي", icon: "home" },
          { route: "app_submit", label: "تقديم طلب", icon: "plus" },
          { route: "app_track", label: "تتبّع الطلبات", icon: "track" },
          { route: "app_certificate", label: "سند الملكية", icon: "cert" },
        ],
      },
    ];
  }
  if (role === "registrar") {
    return [
      {
        label: "العمل",
        items: [
          { route: "staff_dashboard", label: "لوحة العمل", icon: "grid" },
          { route: "staff_manage", label: "إدارة الطلبات", icon: "table", badge: "7" },
          { route: "registrar_review", label: "المراجعة القانونية", icon: "gavel", badge: "2" },
        ],
      },
      {
        label: "الجغرافيا والتقارير",
        items: [
          { route: "map", label: "الخريطة الحيّة", icon: "map" },
          { route: "analytics", label: "التحليلات", icon: "chart" },
        ],
      },
    ];
  }
  if (role === "surveyor") {
    return [
      {
        label: "المساحة",
        items: [
          { route: "surveyor_tasks", label: "مهامي", icon: "tasks", badge: "3" },
          { route: "map", label: "الخريطة الحيّة", icon: "map" },
        ],
      },
    ];
  }
  return [
    {
      label: "الإشراف",
      items: [
        { route: "analytics", label: "التحليلات", icon: "chart" },
        { route: "staff_manage", label: "إدارة الطلبات", icon: "table" },
        { route: "map", label: "الخريطة الحيّة", icon: "map" },
      ],
    },
    {
      label: "العمل",
      items: [
        { route: "staff_dashboard", label: "لوحة العمل", icon: "grid" },
        { route: "registrar_review", label: "المراجعة القانونية", icon: "gavel" },
      ],
    },
  ];
}

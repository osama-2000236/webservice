export type Tone = "neutral" | "info" | "success" | "warning" | "danger";
export type RoleKey = "applicant" | "registrar" | "surveyor" | "admin";

export interface Applicant {
  name: string;
  kind: string;
  kindAr: string;
  nid: string;
  phone: string;
}

export interface Parcel {
  n: string;
  block: string;
  basin: string;
  zone: string;
  use: string;
  area: string;
}

export interface AppDoc {
  t: string;
  k: string;
  req: boolean;
  st: "verified" | "uploaded" | "pending" | "rejected" | "missing";
}

export interface AppEvent {
  s: string;
  at: string;
  by: string;
  note: string;
}

export interface Objection {
  by: string;
  date: string;
  reason: string;
}

export interface Cert {
  id: string;
  issued: string;
  code: string;
}

export interface Application {
  id: string;
  type: string;
  status: string;
  prio: "normal" | "high" | "urgent";
  applicant: Applicant;
  parcel: Parcel;
  desc: string;
  surveyor: string | null;
  registrar: string | null;
  submitted: string;
  updated: string;
  docs: AppDoc[];
  events: AppEvent[];
  objection?: Objection;
  cert?: Cert;
}

export interface Role {
  name: string;
  roleLabel: string;
  initials: string;
  avatarBg: string;
  avatarFg: string;
  home: string;
}

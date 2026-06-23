import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App, makeKpis, nextStates } from "./main";

describe("LRMIS frontend", () => {
  it("renders the role-select entry with all four actors", () => {
    render(<App />);
    expect(screen.getByText("نظام إدارة تسجيل الأراضي")).toBeInTheDocument();
    expect(screen.getByText("مواطن")).toBeInTheDocument();
    expect(screen.getByText("أمين السجل / موظف")).toBeInTheDocument();
    expect(screen.getByText("مسّاح")).toBeInTheDocument();
    expect(screen.getByText("مدير النظام")).toBeInTheDocument();
  });

  it("keeps workflow next states aligned to the backend state machine", () => {
    expect(nextStates("submitted")).toContain("pre_checked");
    expect(nextStates("survey_required")).toContain("surveyed");
    expect(nextStates("approved")).toEqual(["certificate_issued"]);
    expect(nextStates("closed")).toEqual([]);
  });

  it("computes analytics roll-ups for dashboard cards", () => {
    const kpis = makeKpis([
      { status: "approved", objection: { has_objection: false } },
      { status: "under_objection", objection: { has_objection: true } },
    ]);
    expect(kpis.total).toBe(2);
    expect(kpis.approved).toBe(1);
    expect(kpis.underObjection).toBe(1);
  });
});

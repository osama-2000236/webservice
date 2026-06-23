import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { RoleKey } from "./types";

interface SessionValue {
  role: RoleKey | null;
  setRole: (role: RoleKey | null) => void;
}

const SessionContext = createContext<SessionValue | null>(null);
const STORAGE_KEY = "lrmis.role";

export function SessionProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<RoleKey | null>(() => {
    try {
      const v = sessionStorage.getItem(STORAGE_KEY);
      return v ? (v as RoleKey) : null;
    } catch {
      return null;
    }
  });

  const setRole = (next: RoleKey | null) => {
    setRoleState(next);
    try {
      if (next) sessionStorage.setItem(STORAGE_KEY, next);
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
    }
  };

  const value = useMemo(() => ({ role, setRole }), [role]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}

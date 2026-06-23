import type { CSSProperties } from "react";

export function css(decls: string | undefined | null): CSSProperties {
  const out: Record<string, string> = {};
  if (!decls) return out as CSSProperties;
  for (const decl of decls.split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim();
    if (!prop) continue;
    const value = decl.slice(i + 1).trim();
    out[prop.startsWith("--") ? prop : kebabToCamel(prop)] = value;
  }
  return out as CSSProperties;
}

function kebabToCamel(s: string): string {
  return s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
}

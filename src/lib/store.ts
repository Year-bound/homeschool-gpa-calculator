import { YEARS, type GpaData, type GpaRow, type YearKey } from "./types.ts";

// localStorage only: one versioned key, saved on every change. Nothing leaves the browser.
export const STORAGE_KEY = "homeschool-gpa-calculator.v1";

let counter = 0;
export function uid(prefix = "g"): string {
  counter += 1;
  return `${prefix}${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export const newRow = (year: YearKey, id = uid()): GpaRow => ({
  id,
  year,
  name: "",
  credits: 100,
  letter: "",
  percent: "",
  level: "standard",
});

export function emptyData(): GpaData {
  return {
    rows: ["a", "b", "c"].map((k) => newRow("9", `s${k}`)),
    mode: "letter",
    scale: "standard",
    weighted: false,
    dualBonus: 100,
  };
}

export const hasContent = (d: GpaData) => d.rows.some((r) => r.name.trim() || r.letter || r.percent.trim());

/** Reads saved data back, or null when there is none or it is unreadable. */
export function parse(raw: string | null): GpaData | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as { v?: number; data?: Partial<GpaData> };
    if (p?.v !== 1 || !p.data) return null;
    const base = emptyData();
    const rows = Array.isArray(p.data.rows)
      ? p.data.rows.filter((r) => r && YEARS.includes(r.year)).map((r) => ({ ...newRow(r.year), ...r }))
      : base.rows;
    return { ...base, ...p.data, rows };
  } catch {
    return null;
  }
}

export function load(): GpaData | null {
  try {
    return parse(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function save(data: GpaData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, data }));
  } catch {
    /* storage full or blocked: the tool still works for this visit */
  }
}

export function clear(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

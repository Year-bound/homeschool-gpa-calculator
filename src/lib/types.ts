// What the parent types. Everything here stays in the browser.

export type YearKey = "9" | "10" | "11" | "12";
export const YEARS: YearKey[] = ["9", "10", "11", "12"];

export type Level = "standard" | "honors" | "ap" | "dual";
export type GradeMode = "letter" | "percent";
export type Scale = "standard" | "plusminus";
/** Dual-enrollment bonus in hundredths: 0, 0.5 or 1.0. */
export type DualBonus = 0 | 50 | 100;

export type GpaRow = {
  id: string;
  year: YearKey;
  name: string;
  /** Credits in hundredths (25 = 0.25, 100 = 1.0). */
  credits: number;
  /** Letter on the chosen scale ("" = not picked). Used when grades are letters. */
  letter: string;
  /** Whole or decimal percent as typed. Used when grades are percentages. */
  percent: string;
  level: Level;
};

export type GpaData = {
  rows: GpaRow[];
  mode: GradeMode;
  scale: Scale;
  weighted: boolean;
  dualBonus: DualBonus;
};

/** A row reduced to what the GPA maths reads. */
export type Course = { id: string; year: YearKey; name: string; credits: number; grade: string; level: Level };

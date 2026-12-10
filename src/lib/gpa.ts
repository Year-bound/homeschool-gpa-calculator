import { fmtCredits, isFail, letterForPercent, pointsFor, scaleEntries } from "./grades.ts";
import { YEARS, type Course, type DualBonus, type GpaData, type GpaRow, type Scale, type YearKey } from "./types.ts";

// GPA = Σ(points × credits) ÷ Σ(credits), over courses with a letter grade (F included).
// Everything is integer hundredths; rounding is half-up to 2 decimals, once, at the end.

export const CREDIT_OPTIONS = [25, 50, 75, 100, 150, 200];
export const LEVELS = [
  { value: "standard", label: "Regular" },
  { value: "honors", label: "Honors" },
  { value: "ap", label: "AP" },
  { value: "dual", label: "Dual enrollment" },
] as const;

export const GRADE_NAMES: Record<YearKey, string> = {
  "9": "9th grade",
  "10": "10th grade",
  "11": "11th grade",
  "12": "12th grade",
};

/** Weighted-GPA bonuses in hundredths. */
export const HONORS_BONUS = 50;
export const AP_BONUS = 100;

export type GpaResult = {
  /** GPA in hundredths, or null when there are no graded courses. */
  gpa: number | null;
  /** Σ(points × credits) in hundredths of grade points. */
  gradePoints: number;
  /** Σ(credits) of graded courses, hundredths. */
  gradedCredits: number;
};

type Weighting = { scale: Scale; weighted: boolean; dualBonus: DualBonus };

function roundHalfUp(num: number, den: number): number {
  return Math.floor((2 * num + den) / (2 * den));
}

export function bonusFor(course: Course, w: Weighting): number {
  if (!w.weighted) return 0;
  if (isFail(w.scale, course.grade)) return 0; // no bonus on F
  if (course.level === "honors") return HONORS_BONUS;
  if (course.level === "ap") return AP_BONUS;
  if (course.level === "dual") return w.dualBonus;
  return 0;
}

/** "Honors +0.5, AP +1.0[, Dual enrollment +0.5]", from the same values bonusFor uses. */
export function weightingRule(dualBonus: DualBonus): string {
  const parts = [`Honors +${fmtCredits(HONORS_BONUS)}`, `AP +${fmtCredits(AP_BONUS)}`];
  if (dualBonus) parts.push(`Dual enrollment +${fmtCredits(dualBonus)}`);
  return parts.join(", ");
}

export function gpaOf(courses: Course[], w: Weighting, weighted = false): GpaResult {
  let num = 0;
  let den = 0;
  for (const c of courses) {
    const points = pointsFor(w.scale, c.grade);
    if (points === null) continue;
    num += (points + (weighted ? bonusFor(c, w) : 0)) * c.credits;
    den += c.credits;
  }
  if (den === 0) return { gpa: null, gradePoints: 0, gradedCredits: 0 };
  return { gpa: roundHalfUp(num, den), gradePoints: roundHalfUp(num, 100), gradedCredits: den };
}

/** A typed percent → the scale's letter ("" when blank or out of 0–100). Decimals round half up (89.5 → 90). */
export function letterOf(row: Pick<GpaRow, "percent" | "letter">, d: Pick<GpaData, "mode" | "scale">): string {
  if (d.mode === "letter") return row.letter;
  const t = row.percent.trim();
  if (!t) return "";
  const n = Number(t);
  if (!Number.isFinite(n) || n < 0 || n > 100) return "";
  return letterForPercent(Math.floor(n + 0.5), scaleEntries(d.scale)) ?? "";
}

/** Rows that have a name or a grade, as courses. */
export function toCourses(d: GpaData): Course[] {
  return d.rows
    .filter((r) => r.name.trim() || letterOf(r, d))
    .map((r) => ({
      id: r.id,
      year: r.year,
      name: r.name.trim(),
      credits: r.credits,
      grade: letterOf(r, d),
      level: r.level,
    }));
}

export type YearResult = {
  year: YearKey;
  courses: number;
  credits: number;
  unweighted: GpaResult;
  weighted: GpaResult | null;
};

/** Each year's GPA and the cumulative GPA over every graded course (never an average of the years). */
export function results(d: GpaData): { years: YearResult[]; overall: Omit<YearResult, "year"> } {
  const of = (cs: Course[]) => ({
    courses: cs.length,
    credits: cs.reduce((n, c) => n + c.credits, 0),
    unweighted: gpaOf(cs, d, false),
    weighted: d.weighted ? gpaOf(cs, d, true) : null,
  });
  const all = toCourses(d);
  return { years: YEARS.map((y) => ({ year: y, ...of(all.filter((c) => c.year === y)) })), overall: of(all) };
}

/** "3.56", or "–" with nothing graded. */
export const fmtGpa = (r: GpaResult | null) => (r && r.gpa !== null ? (r.gpa / 100).toFixed(2) : "–");

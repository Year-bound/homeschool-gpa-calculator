import type { Scale } from "./types.ts";

// Grading scales. All points are integers in hundredths (400 = 4.0) so the GPA maths never touches floating point.

/** cutoff: the lowest whole percent for the letter. */
export type ScaleEntry = { letter: string; points: number; range: string; cutoff: number };

export const STANDARD: ScaleEntry[] = [
  { letter: "A", points: 400, range: "90–100", cutoff: 90 },
  { letter: "B", points: 300, range: "80–89", cutoff: 80 },
  { letter: "C", points: 200, range: "70–79", cutoff: 70 },
  { letter: "D", points: 100, range: "60–69", cutoff: 60 },
  { letter: "F", points: 0, range: "below 60", cutoff: 0 },
];

/** A common plus/minus split (not a universal standard). */
export const PLUS_MINUS: ScaleEntry[] = [
  { letter: "A", points: 400, range: "93–100", cutoff: 93 },
  { letter: "A−", points: 370, range: "90–92", cutoff: 90 },
  { letter: "B+", points: 330, range: "87–89", cutoff: 87 },
  { letter: "B", points: 300, range: "83–86", cutoff: 83 },
  { letter: "B−", points: 270, range: "80–82", cutoff: 80 },
  { letter: "C+", points: 230, range: "77–79", cutoff: 77 },
  { letter: "C", points: 200, range: "73–76", cutoff: 73 },
  { letter: "C−", points: 170, range: "70–72", cutoff: 70 },
  { letter: "D+", points: 130, range: "67–69", cutoff: 67 },
  { letter: "D", points: 100, range: "63–66", cutoff: 63 },
  { letter: "D−", points: 70, range: "60–62", cutoff: 60 },
  { letter: "F", points: 0, range: "below 60", cutoff: 0 },
];

export const scaleEntries = (scale: Scale): ScaleEntry[] => (scale === "standard" ? STANDARD : PLUS_MINUS);

/** Whole percent (0–100) → the scale's letter. Entries are sorted high → low. */
export function letterForPercent(percent: number, entries: ScaleEntry[]): string | null {
  for (const e of entries) if (percent >= e.cutoff) return e.letter;
  return null;
}

/** Points in hundredths for a letter grade, or null when it has none on this scale. */
export function pointsFor(scale: Scale, grade: string): number | null {
  if (grade === "") return null;
  const entry = scaleEntries(scale).find((e) => e.letter === grade);
  return entry ? entry.points : null;
}

/** True when the letter is the scale's failing grade (zero points). */
export function isFail(scale: Scale, grade: string): boolean {
  return grade === "F" || pointsFor(scale, grade) === 0;
}

/** Format hundredths with fixed decimals, e.g. 350 → "3.50", 100 → "1.0" (digits=1). */
export function fmtHundredths(value: number, digits: 1 | 2 = 2): string {
  if (!Number.isFinite(value)) return "—";
  const neg = value < 0;
  const v = Math.abs(value);
  if (digits === 2) return `${neg ? "-" : ""}${Math.floor(v / 100)}.${String(v % 100).padStart(2, "0")}`;
  const tenths = Math.floor((v + 5) / 10);
  return `${neg ? "-" : ""}${Math.floor(tenths / 10)}.${tenths % 10}`;
}

/** Credits print as 1.0 / 0.5 / 0.25 / 1.75 (quarters keep two decimals). */
export function fmtCredits(hundredths: number): string {
  return hundredths % 10 === 0 ? fmtHundredths(hundredths, 1) : fmtHundredths(hundredths, 2);
}

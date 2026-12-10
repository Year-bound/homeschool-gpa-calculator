import { describe, expect, it } from "vitest";
import { fmtCredits, fmtHundredths, letterForPercent, PLUS_MINUS, pointsFor, STANDARD } from "./grades.ts";
import { bonusFor, fmtGpa, gpaOf, letterOf, results, toCourses, weightingRule } from "./gpa.ts";
import { emptyData, hasContent, newRow, parse } from "./store.ts";
import type { Course, GpaData, GpaRow } from "./types.ts";

const course = (
  grade: string,
  credits = 100,
  level: Course["level"] = "standard",
  year: Course["year"] = "9",
): Course => ({
  id: Math.random().toString(),
  year,
  name: "x",
  credits,
  grade,
  level,
});
const std = { scale: "standard", weighted: false, dualBonus: 0 } as const;
const wtd = { scale: "standard", weighted: true, dualBonus: 50 } as const;

function data(rows: Partial<GpaRow>[], patch: Partial<GpaData> = {}): GpaData {
  return { ...emptyData(), rows: rows.map((r, i) => ({ ...newRow("9", `r${i}`), ...r })), ...patch };
}

describe("scales", () => {
  it("maps standard letters to points", () => {
    expect(pointsFor("standard", "A")).toBe(400);
    expect(pointsFor("standard", "F")).toBe(0);
    expect(pointsFor("standard", "A−")).toBeNull();
    expect(pointsFor("standard", "")).toBeNull();
  });
  it("maps plus/minus letters to points", () => {
    expect(pointsFor("plusminus", "A−")).toBe(370);
    expect(pointsFor("plusminus", "B+")).toBe(330);
    expect(pointsFor("plusminus", "D−")).toBe(70);
  });
  it("finds the letter for a percent at the cutoffs", () => {
    expect(letterForPercent(90, STANDARD)).toBe("A");
    expect(letterForPercent(89, STANDARD)).toBe("B");
    expect(letterForPercent(0, STANDARD)).toBe("F");
    expect(letterForPercent(93, PLUS_MINUS)).toBe("A");
    expect(letterForPercent(92, PLUS_MINUS)).toBe("A−");
    expect(letterForPercent(59, PLUS_MINUS)).toBe("F");
  });
  it("formats hundredths and credits", () => {
    expect(fmtHundredths(356)).toBe("3.56");
    expect(fmtHundredths(305)).toBe("3.05");
    expect(fmtCredits(100)).toBe("1.0");
    expect(fmtCredits(50)).toBe("0.5");
    expect(fmtCredits(25)).toBe("0.25");
    expect(fmtCredits(175)).toBe("1.75");
  });
});

describe("percent grades", () => {
  const pct = { mode: "percent", scale: "standard" } as const;
  it("rounds decimals half up", () => {
    expect(letterOf({ percent: "89.5", letter: "" }, pct)).toBe("A");
    expect(letterOf({ percent: "89.4", letter: "" }, pct)).toBe("B");
  });
  it("rejects blanks and out-of-range values", () => {
    expect(letterOf({ percent: "", letter: "" }, pct)).toBe("");
    expect(letterOf({ percent: "101", letter: "" }, pct)).toBe("");
    expect(letterOf({ percent: "-1", letter: "" }, pct)).toBe("");
    expect(letterOf({ percent: "abc", letter: "" }, pct)).toBe("");
  });
  it("uses the letter as picked in letter mode", () => {
    expect(letterOf({ percent: "50", letter: "B" }, { mode: "letter", scale: "standard" })).toBe("B");
  });
});

describe("gpaOf", () => {
  it("is null with nothing graded", () => {
    expect(gpaOf([], std).gpa).toBeNull();
    expect(gpaOf([course("")], std).gpa).toBeNull();
  });
  it("weights by credits", () => {
    // A (4.0 × 1) + C (2.0 × 0.5) = 5.0 over 1.5 credits = 3.33
    expect(gpaOf([course("A"), course("C", 50)], std).gpa).toBe(333);
  });
  it("counts F in the GPA", () => {
    expect(gpaOf([course("A"), course("F")], std).gpa).toBe(200);
  });
  it("rounds half up once at the end", () => {
    // (4 + 3 + 3) / 3 = 3.333… → 3.33; (4 + 4 + 3) / 3 = 3.666… → 3.67
    expect(gpaOf([course("A"), course("B"), course("B")], std).gpa).toBe(333);
    expect(gpaOf([course("A"), course("A"), course("B")], std).gpa).toBe(367);
    // 3.125 → 3.13 (A, B, B, B over 0.5, 0.5, 0.5, 0.5 … use eighths): (4×1 + 3×7) / 8 = 3.125
    expect(gpaOf([course("A"), course("B", 700)], std).gpa).toBe(313);
  });
  it("adds weighted bonuses only when asked", () => {
    const cs = [course("B", 100, "honors"), course("B", 100, "ap"), course("B", 100, "dual"), course("B")];
    expect(gpaOf(cs, wtd, false).gpa).toBe(300);
    // (3.5 + 4.0 + 3.5 + 3.0) / 4 = 3.5
    expect(gpaOf(cs, wtd, true).gpa).toBe(350);
  });
  it("never adds a bonus to an F", () => {
    expect(bonusFor(course("F", 100, "ap"), wtd)).toBe(0);
    expect(bonusFor(course("A", 100, "ap"), wtd)).toBe(100);
    expect(bonusFor(course("A", 100, "ap"), std)).toBe(0);
  });
  it("describes the weighting rule", () => {
    expect(weightingRule(0)).toBe("Honors +0.5, AP +1.0");
    expect(weightingRule(100)).toBe("Honors +0.5, AP +1.0, Dual enrollment +1.0");
  });
});

describe("results", () => {
  it("gives each year and a cumulative GPA over every course", () => {
    const d = data([
      { year: "9", letter: "A", credits: 100 },
      { year: "10", letter: "C", credits: 100 },
      { year: "10", letter: "C", credits: 100 },
    ]);
    const r = results(d);
    expect(fmtGpa(r.years[0].unweighted)).toBe("4.00");
    expect(fmtGpa(r.years[1].unweighted)).toBe("2.00");
    expect(fmtGpa(r.years[2].unweighted)).toBe("–");
    // Cumulative is 8 / 3 = 2.67, not the average of the years (3.00).
    expect(fmtGpa(r.overall.unweighted)).toBe("2.67");
    expect(r.overall.credits).toBe(300);
    expect(r.overall.weighted).toBeNull();
  });
  it("shows a weighted GPA when weighting is on", () => {
    const d = data([{ letter: "A", level: "dual" }], { weighted: true, dualBonus: 50 });
    expect(fmtGpa(results(d).overall.weighted)).toBe("4.50");
  });
  it("skips empty rows but keeps named, ungraded ones", () => {
    const d = data([{ name: "Biology" }, {}, { letter: "B" }]);
    expect(toCourses(d).map((c) => c.grade)).toEqual(["", "B"]);
    expect(results(d).overall.credits).toBe(200);
    expect(fmtGpa(results(d).overall.unweighted)).toBe("3.00");
  });
});

describe("store", () => {
  it("starts with three empty 9th grade rows", () => {
    const d = emptyData();
    expect(d.rows).toHaveLength(3);
    expect(hasContent(d)).toBe(false);
  });
  it("round-trips saved data and drops bad rows", () => {
    const saved = data([{ name: "Algebra", letter: "A" }]);
    const raw = JSON.stringify({ v: 1, data: { ...saved, rows: [...saved.rows, { year: "13" }, null] } });
    const back = parse(raw);
    expect(back?.rows).toHaveLength(1);
    expect(back?.rows[0].name).toBe("Algebra");
  });
  it("ignores other versions and broken JSON", () => {
    expect(parse(JSON.stringify({ v: 2, data: {} }))).toBeNull();
    expect(parse("{")).toBeNull();
    expect(parse(null)).toBeNull();
  });
});

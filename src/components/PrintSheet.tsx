import { fmtGpa, GRADE_NAMES, LEVELS, results, toCourses, weightingRule } from "../lib/gpa.ts";
import { fmtCredits } from "../lib/grades.ts";
import type { GpaData } from "../lib/types.ts";

/** The printed page: plain tables per year. Hidden on screen, shown only when printing. */
export function PrintSheet({ d, today }: { d: GpaData; today: Date }) {
  const r = results(d);
  const cs = toCourses(d);
  const date = today.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const levelName = (l: string) => LEVELS.find((x) => x.value === l)?.label ?? "";
  return (
    <div className="print-sheet" aria-hidden="true">
      <p className="cp-title">Homeschool GPA</p>
      <p className="cp-meta">{date}</p>
      {r.years
        .filter((y) => y.courses)
        .map((y) => (
          <table key={y.year} className="cp-table">
            <thead>
              <tr>
                <th>{GRADE_NAMES[y.year]}</th>
                <th>Level</th>
                <th className="cp-num">Credits</th>
                <th className="cp-num">Grade</th>
              </tr>
            </thead>
            <tbody>
              {cs
                .filter((c) => c.year === y.year)
                .map((c) => (
                  <tr key={c.id}>
                    <td>{c.name || "–"}</td>
                    <td>{levelName(c.level)}</td>
                    <td className="cp-num">{fmtCredits(c.credits)}</td>
                    <td className="cp-num">{c.grade || "–"}</td>
                  </tr>
                ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}>GPA{y.weighted ? " (weighted)" : ""}</td>
                <td className="cp-num">
                  {fmtGpa(y.unweighted)}
                  {y.weighted ? ` (${fmtGpa(y.weighted)})` : ""}
                </td>
              </tr>
            </tfoot>
          </table>
        ))}
      <p className="cp-total">
        Overall GPA {fmtGpa(r.overall.unweighted)}
        {r.overall.weighted ? ` · weighted ${fmtGpa(r.overall.weighted)}` : ""} · {fmtCredits(r.overall.credits)}{" "}
        credits
      </p>
      <p className="cp-meta">
        {d.scale === "standard" ? "A–F scale" : "Plus and minus scale"}, 4.0 points for an A.
        {d.weighted ? ` Weighted: ${weightingRule(d.dualBonus)}.` : ""} Cumulative GPA is worked out over every course.
      </p>
    </div>
  );
}

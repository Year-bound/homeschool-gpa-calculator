import { useEffect, useMemo, useState } from "react";
import { fmtGpa, GRADE_NAMES, results, weightingRule } from "../lib/gpa.ts";
import { fmtCredits } from "../lib/grades.ts";
import { clear, emptyData, hasContent, load, newRow, save } from "../lib/store.ts";
import { YEARS, type DualBonus, type GpaData, type GpaRow, type YearKey } from "../lib/types.ts";
import { CourseRow } from "./CourseRow.tsx";
import { PrintSheet } from "./PrintSheet.tsx";
import { Segmented } from "./Segmented.tsx";

type Undo = { label: string; restore: () => void };

function initial(): GpaData {
  const saved = load();
  return saved && hasContent(saved) ? saved : emptyData();
}

export function GpaCalculator() {
  const [data, setData] = useState<GpaData>(initial);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [today] = useState(() => new Date());

  useEffect(() => save(data), [data]);

  const set = (patch: Partial<GpaData>) => setData((d) => ({ ...d, ...patch }));
  const update = (id: string, patch: Partial<GpaRow>) =>
    setData((d) => ({ ...d, rows: d.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
  const add = (year: YearKey) => {
    const r = newRow(year);
    set({ rows: [...data.rows, r] });
    requestAnimationFrame(() => document.getElementById(`gp-name-${r.id}`)?.focus());
  };
  const remove = (r: GpaRow, label: string) => {
    const before = data.rows;
    set({ rows: data.rows.filter((x) => x.id !== r.id) });
    setUndo({ label, restore: () => setData((d) => ({ ...d, rows: before })) });
  };
  const startOver = () => {
    const before = data;
    clear();
    setData(emptyData());
    setUndo({ label: "every course", restore: () => setData(before) });
  };

  const res = useMemo(() => results(data), [data]);

  return (
    <>
      <main className="page">
        <header className="hero">
          <h1>Homeschool GPA calculator</h1>
          <p className="lead">
            Enter each course’s grade and credits. You get each year’s GPA and the overall GPA, weighted and unweighted.
          </p>
        </header>

        <div className="card">
          <div className="settings">
            <Segmented<GpaData["mode"]>
              legend="Grades as"
              value={data.mode}
              options={[
                { value: "letter", label: "Letters" },
                { value: "percent", label: "Percent" },
              ]}
              onChange={(mode) => set({ mode })}
            />
            <Segmented<GpaData["scale"]>
              legend="Scale"
              value={data.scale}
              options={[
                { value: "standard", label: "A–F" },
                { value: "plusminus", label: "Plus and minus" },
              ]}
              onChange={(scale) => set({ scale })}
            />
            <Segmented<"off" | "on">
              legend="Weighted GPA"
              value={data.weighted ? "on" : "off"}
              options={[
                { value: "off", label: "Off" },
                { value: "on", label: "On" },
              ]}
              onChange={(v) => set({ weighted: v === "on" })}
            />
            {data.weighted && (
              <div className="weighting">
                <p>Weighted: {weightingRule(0)}.</p>
                <label>
                  Dual enrollment
                  <select
                    className="cell cell-small"
                    value={data.dualBonus}
                    onChange={(e) => set({ dualBonus: Number(e.target.value) as DualBonus })}
                  >
                    <option value={0}>+0</option>
                    <option value={50}>+0.5</option>
                    <option value={100}>+1.0</option>
                  </select>
                </label>
                <p className="muted">The unweighted GPA always shows too.</p>
              </div>
            )}
          </div>

          <div className="years">
            {YEARS.map((y, yi) => {
              const rows = data.rows.filter((r) => r.year === y);
              const yr = res.years[yi];
              return (
                <section key={y} aria-labelledby={`gp-year-${y}`} className="year">
                  <div className="year-head">
                    <h2 id={`gp-year-${y}`}>
                      <span aria-hidden="true" className={`dot dot-${y}`} />
                      {GRADE_NAMES[y]}
                    </h2>
                    {yr.unweighted.gpa !== null && (
                      <p className="year-gpa" aria-live="polite">
                        GPA <strong>{fmtGpa(yr.unweighted)}</strong>
                        {yr.weighted && (
                          <>
                            {" "}
                            · weighted <strong>{fmtGpa(yr.weighted)}</strong>
                          </>
                        )}
                      </p>
                    )}
                  </div>
                  {rows.length > 0 && (
                    <div className="table-wrap">
                      <table className="courses">
                        <caption className="sr-only">{GRADE_NAMES[y]} courses</caption>
                        <thead>
                          <tr>
                            <th scope="col">Course</th>
                            <th scope="col" className="col-grade">
                              Grade
                            </th>
                            <th scope="col" className="col-credits">
                              Credits
                            </th>
                            <th scope="col" className="col-level">
                              Level
                            </th>
                            <th scope="col" className="col-remove">
                              <span className="sr-only">Remove</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((r, i) => (
                            <CourseRow
                              key={r.id}
                              r={r}
                              index={i}
                              d={data}
                              update={(p) => update(r.id, p)}
                              remove={(label) => remove(r, label)}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <div>
                    <button type="button" className="button button-secondary" onClick={() => add(y)}>
                      <span aria-hidden="true">+</span>
                      {rows.length ? "Add a course" : `Add a ${GRADE_NAMES[y].toLowerCase()} course`}
                    </button>
                  </div>
                </section>
              );
            })}
            <div role="status" className="undo">
              {undo && (
                <>
                  <span>Removed {undo.label}.</span>
                  <button
                    type="button"
                    className="link-button"
                    onClick={() => {
                      undo.restore();
                      setUndo(null);
                    }}
                  >
                    Undo
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="summary">
            <div className="summary-row">
              <dl className="totals" aria-live="polite">
                <div>
                  <dt>Overall GPA</dt>
                  <dd>{fmtGpa(res.overall.unweighted)}</dd>
                </div>
                {res.overall.weighted && (
                  <div>
                    <dt>Weighted</dt>
                    <dd>{fmtGpa(res.overall.weighted)}</dd>
                  </div>
                )}
                <div>
                  <dt>Credits</dt>
                  <dd>{fmtCredits(res.overall.credits)}</dd>
                </div>
              </dl>
              <button type="button" className="button button-primary" onClick={() => window.print()}>
                Print results
              </button>
            </div>
            <div className="summary-foot">
              <p className="muted">
                Courses without a grade aren’t counted. Cumulative GPA uses every course, not an average of the years.
              </p>
              {hasContent(data) && (
                <button type="button" className="link-button" onClick={startOver}>
                  Start over
                </button>
              )}
            </div>
          </div>
        </div>
        <p className="footnote">
          Your courses are saved in this browser only. Nothing is uploaded.{" "}
          <a href="https://github.com/Year-bound/homeschool-gpa-calculator">Source on GitHub</a>
        </p>
      </main>
      <PrintSheet d={data} today={today} />
    </>
  );
}

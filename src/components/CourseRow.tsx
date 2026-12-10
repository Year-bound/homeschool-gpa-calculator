import { CREDIT_OPTIONS, letterOf, LEVELS } from "../lib/gpa.ts";
import { fmtCredits, scaleEntries } from "../lib/grades.ts";
import type { GpaData, GpaRow, Level } from "../lib/types.ts";

export const NAME_MAX = 80;

export function CourseRow({
  r,
  index,
  d,
  update,
  remove,
}: {
  r: GpaRow;
  index: number;
  d: GpaData;
  update: (patch: Partial<GpaRow>) => void;
  remove: (label: string) => void;
}) {
  const label = r.name.trim() || `course ${index + 1}`;
  const letters = scaleEntries(d.scale).map((e) => e.letter);
  const shown = letterOf(r, d);
  const badPercent = d.mode === "percent" && r.percent.trim() !== "" && !shown;
  return (
    <tr>
      <td data-label="Course">
        <label className="sr-only" htmlFor={`gp-name-${r.id}`}>
          Course name
        </label>
        <input
          id={`gp-name-${r.id}`}
          className="cell"
          maxLength={NAME_MAX}
          placeholder="Course name"
          value={r.name}
          onChange={(e) => update({ name: e.target.value })}
        />
      </td>
      <td data-label="Grade">
        {d.mode === "letter" ? (
          <>
            <label className="sr-only" htmlFor={`gp-grade-${r.id}`}>
              Grade, {label}
            </label>
            <select
              id={`gp-grade-${r.id}`}
              className="cell"
              value={letters.includes(r.letter) ? r.letter : ""}
              onChange={(e) => update({ letter: e.target.value })}
            >
              <option value="">–</option>
              {letters.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </>
        ) : (
          <>
            <label className="sr-only" htmlFor={`gp-grade-${r.id}`}>
              Percent, {label}
            </label>
            <span className="percent">
              <input
                id={`gp-grade-${r.id}`}
                className="cell"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step="any"
                placeholder="%"
                aria-invalid={badPercent ? true : undefined}
                aria-describedby={`gp-letter-${r.id}`}
                value={r.percent}
                onChange={(e) => update({ percent: e.target.value })}
              />
              <span id={`gp-letter-${r.id}`} className="percent-letter">
                {shown}
              </span>
            </span>
            {badPercent && (
              <p className="field-error" role="alert">
                0 to 100
              </p>
            )}
          </>
        )}
      </td>
      <td data-label="Credits">
        <label className="sr-only" htmlFor={`gp-credits-${r.id}`}>
          Credits, {label}
        </label>
        <select
          id={`gp-credits-${r.id}`}
          className="cell"
          value={r.credits}
          onChange={(e) => update({ credits: Number(e.target.value) })}
        >
          {CREDIT_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {fmtCredits(c)}
            </option>
          ))}
        </select>
      </td>
      <td data-label="Level">
        <label className="sr-only" htmlFor={`gp-level-${r.id}`}>
          Level, {label}
        </label>
        <select
          id={`gp-level-${r.id}`}
          className="cell"
          value={r.level}
          onChange={(e) => update({ level: e.target.value as Level })}
        >
          {LEVELS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </td>
      <td className="remove-cell">
        <button type="button" className="icon-button" onClick={() => remove(label)} aria-label={`Remove ${label}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </td>
    </tr>
  );
}

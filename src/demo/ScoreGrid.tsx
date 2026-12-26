"use client";
import type { Tile } from "./data";
import type { Version } from "./types";

const kind = (t: Tile) => (t.passed === t.total ? "pass" : t.passed === 0 ? "fail" : "partial");
const mark = (t: Tile) => (t.passed === t.total ? "✓" : t.passed === 0 ? "×" : `${t.passed}/${t.total}`);
const solid = (list: Tile[]) => list.filter((t) => t.passed === t.total).length;

type Props = {
  scores: Record<Version, Tile[]>;
  version: Version;
  onVersion: (v: Version) => void;
  /** Give `href` to make each square a link, or `onSelect` to make it a button. */
  href?: (id: string) => string;
  onSelect?: (id: string) => void;
  selected?: string;
};

export function ScoreGrid({ scores, version, onVersion, href, onSelect, selected }: Props) {
  return (
    <>
      <div className="versions" role="group" aria-label="Agent version">
        {(["v1", "v2"] as const).map((v) => (
          <button key={v} type="button" aria-pressed={v === version} onClick={() => onVersion(v)}>
            {v === "v1" ? "First version" : "After the fix"}
            <strong>{solid(scores[v])} of {scores[v].length}</strong>
          </button>
        ))}
      </div>
      <ul className="tiles">
        {scores[version].map((t) => {
          const label = `${t.title}: passed ${t.passed} of ${t.total} runs`;
          const props = { className: `tile ${kind(t)}`, "aria-label": label, title: label };
          return (
            <li key={t.id}>
              {href ? <a {...props} href={href(t.id)}>{mark(t)}</a> : (
                <button {...props} type="button" aria-current={t.id === selected || undefined} onClick={() => onSelect?.(t.id)}>{mark(t)}</button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="key">
        <span><b className="pass">✓</b> passed all 3 runs</span>
        <span><b className="partial">1/3</b> passed some</span>
        <span><b className="fail">×</b> failed all 3</span>
      </p>
    </>
  );
}

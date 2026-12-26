export const Mark = ({ ok }: { ok: boolean }) => <svg viewBox="0 0 12 12" aria-hidden="true"><path d={ok ? "M2 6.5l2.8 2.8L10 3" : "M3 3l6 6M9 3l-6 6"} /></svg>;

/** A row of test cases, passed first, then failed. For counts from a post, not for picking. */
export function Pegs({ pass, fail, label }: { pass: number; fail: number; label: string }) {
  return <div className="pegs still" role="img" aria-label={label}>{Array.from({ length: pass + fail }, (_, i) => <i key={i} className={i < pass ? "up" : "down"}><Mark ok={i < pass} /></i>)}</div>;
}

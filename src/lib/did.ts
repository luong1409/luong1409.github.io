import type { Run, Step } from "@/demo/types";

export const refusal = (s: Step) => (s.result as { error?: string } | null)?.error;

/** What one step did, in plain words. `kind` picks its color. */
export function did(s: Step): { verb: string; detail: string; kind: "s" | "g" | "c" | "h" | "x" } {
  const a = s.args as Record<string, string | number>;
  if (s.tool === "search_help") return { kind: "s", verb: "Searched the help articles", detail: String(a.query ?? "") };
  if (s.tool === "get_order") return { kind: "g", verb: refusal(s) ? "Looked for an order, found none" : "Looked up an order", detail: String(a.order_id ?? "") };
  if (s.tool === "create_refund") return refusal(s) ? { kind: "x", verb: `Refund of $${a.amount} refused`, detail: String(a.order_id ?? "") } : { kind: "c", verb: `Refunded $${a.amount}`, detail: String(a.order_id ?? "") };
  return { kind: "h", verb: "Passed it to a person", detail: "" };
}
export const paid = (run: Run, shown = Infinity) => run.steps.slice(0, shown).reduce((n, s) => (s.tool === "create_refund" && !refusal(s) ? n + Number(s.args.amount) : n), 0);

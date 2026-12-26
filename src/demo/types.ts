export type ToolName = "search_help" | "get_order" | "create_refund" | "handoff";
export type Args = Record<string, unknown>;
export type Step = { tool: ToolName; args: Args; result: unknown };
export type Run = { steps: Step[]; reply: string; cost: number; error?: string };

export type Check =
  | { type: "did" | "never"; tool: ToolName; args?: Record<string, string | number>; label: string }
  | { type: "says" | "avoids"; pattern: string; label: string };
export type Grade = { label: string; pass: boolean };

export type Case = { id: string; title: string; from: string; message: string; held?: boolean; checks: Check[] };
export type Version = "v1" | "v2";
export type EvalFile = {
  version: Version; model: string; ranAt: string; runsPerCase: number; cost: number;
  results: { id: string; runs: Run[] }[];
};

import v1 from "./runs/v1.json";
import v2 from "./runs/v2.json";
import type { EvalFile, Version } from "./types";

export const evals: Record<Version, EvalFile> = { v1: v1 as unknown as EvalFile, v2: v2 as unknown as EvalFile };

"use client";
import { useState } from "react";
import type { Tile } from "@/demo/data";
import { ScoreGrid } from "@/demo/ScoreGrid";
import type { Version } from "@/demo/types";

export function HeroScores({ scores }: { scores: Record<Version, Tile[]> }) {
  const [version, setVersion] = useState<Version>("v1");
  return <ScoreGrid scores={scores} version={version} onVersion={setVersion} href={(id) => `/demo/#${id}`} />;
}

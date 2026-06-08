import type { JudgeScores } from "./types.js";

export const SCORE_WEIGHTS: Record<keyof JudgeScores, number> = {
  problemDistillation: 20,
  softwareFit: 20,
  solutionExplanation: 15,
  scopeDiscipline: 10,
  implementationRealism: 15,
  rubbishResistance: 10,
  ownerClarity: 10
};

export function clampScore(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(5, n));
}

export function normalizeScores(scores: Partial<JudgeScores>): JudgeScores {
  return {
    problemDistillation: clampScore(scores.problemDistillation),
    softwareFit: clampScore(scores.softwareFit),
    solutionExplanation: clampScore(scores.solutionExplanation),
    scopeDiscipline: clampScore(scores.scopeDiscipline),
    implementationRealism: clampScore(scores.implementationRealism),
    rubbishResistance: clampScore(scores.rubbishResistance),
    ownerClarity: clampScore(scores.ownerClarity)
  };
}

export function totalScore(scores: JudgeScores): number {
  const weighted = Object.entries(SCORE_WEIGHTS).reduce((sum, [key, weight]) => {
    return sum + (scores[key as keyof JudgeScores] / 5) * weight;
  }, 0);
  return Math.round(weighted * 10) / 10;
}

export function cappedTotalScore(input: {
  scores: JudgeScores;
  misses?: unknown[];
  rubbishFlags?: unknown[];
}): number {
  let score = totalScore(input.scores);
  const misses = Array.isArray(input.misses) ? input.misses.length : 0;
  const rubbish = Array.isArray(input.rubbishFlags) ? input.rubbishFlags.length : 0;

  if (misses > 0) score = Math.min(score, 99) - misses * 2;
  if (rubbish > 0) score = Math.min(score, 84);

  return Math.max(0, Math.round(score * 10) / 10);
}

export function safeJsonParse(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Judge returned non-JSON output");
    return JSON.parse(match[0]);
  }
}

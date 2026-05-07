import { getDataSnapshot, getUserById } from "../data/repositories";
import { getDegradedReviewResults, getRemedialExercises } from "./config";
import type { ProgressStatus } from "../domain/types";

const levelLabels: Record<string, string> = {
  "level-1": "关1 布局视图",
  "level-2": "关2 画底板",
  "level-3": "关3 画圆筒",
  "level-4": "关4 画支承板",
  "level-5": "关5 画肋板",
  "level-6": "关6 画凸台",
  "level-7": "关7 检查与描深"
};

const orderedLevelIds = Object.keys(levelLabels);

function getLevelStatus(
  progressMap: Map<string, { status: ProgressStatus; score?: number; attemptCount: number }>,
  levelId: string,
  index: number,
  previewCompletionRate: number
) {
  const existing = progressMap.get(levelId);

  if (existing) {
    return existing;
  }

  if (index === 0) {
    return {
      status: previewCompletionRate >= 0.8 ? ("unlocked" as const) : ("locked" as const),
      score: undefined,
      attemptCount: 0
    };
  }

  const previous = progressMap.get(orderedLevelIds[index - 1] ?? "");

  if (previous?.status === "passed") {
    return {
      status: "unlocked" as const,
      score: undefined,
      attemptCount: 0
    };
  }

  return {
    status: "locked" as const,
    score: undefined,
    attemptCount: 0
  };
}

export function getChallengeOverview(userId: string) {
  const snapshot = getDataSnapshot();
  const user = getUserById(userId);
  const records = snapshot.progress.filter((record) => record.userId === userId);
  const progressMap = new Map(records.map((record) => [record.levelId, { status: record.status, score: record.score, attemptCount: record.attemptCount }]));
  const degradedHint = getDegradedReviewResults().value[0] ?? null;
  const remedialExercise = getRemedialExercises().value[0] ?? null;
  const previewCompletionRate = user?.previewCompletionRate ?? 0;

  return orderedLevelIds.map((levelId, index) => {
    const state = getLevelStatus(progressMap, levelId, index, previewCompletionRate);

    return {
      levelId,
      levelLabel: levelLabels[levelId] ?? levelId,
      status: state.status,
      score: state.score,
      attemptCount: state.attemptCount,
      previewCompletionRate,
      degradedHint,
      remedialExercise
    };
  });
}

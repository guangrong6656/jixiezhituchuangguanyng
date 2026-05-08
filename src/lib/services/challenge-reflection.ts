import { getDataSnapshot } from "../data/repositories";

import { resolveGapCheck, shouldOpenGapCheck, shouldPlayReviewAnimation } from "./emotion-support";

export function getChallengeReflectionState(userId: string) {
  const snapshot = getDataSnapshot();
  const progressRecords = snapshot.progress.filter((record) => record.userId === userId);
  const reviews = snapshot.reviewLog.filter((review) => review.userId === userId && review.workType === "challenge");
  const latestReview = reviews[reviews.length - 1] ?? null;
  const previousReview = reviews.length > 1 ? reviews[reviews.length - 2] : null;
  const reviewAnimationReady = shouldPlayReviewAnimation(previousReview?.score, latestReview?.score);

  return {
    shouldOpenGapCheck: shouldOpenGapCheck(progressRecords),
    gapCheckOptions: [
      { value: "calm", label: "状态还行" },
      { value: "anxious", label: "有点焦虑" },
      { value: "need_help", label: "需要帮忙" }
    ] as const,
    anxiousResolution: resolveGapCheck("anxious"),
    helpResolution: resolveGapCheck("need_help"),
    reviewAnimationReady,
    reviewAnimationMessage: reviewAnimationReady ? "你刚完成了一次关键修正，继续保持这个节奏。" : "继续完成修正后，这里会展示复盘反馈。"
  };
}

import { getDataSnapshot } from "../data/repositories";
import { getRemedialExercises } from "./config";
import { getStudentReviewSummary } from "./review";

export function getStudentHomeworkSummary(userId: string) {
  const snapshot = getDataSnapshot();
  const homeworkReviews = snapshot.reviewLog.filter((review) => review.userId === userId && review.workType === "challenge");
  const latestReview = homeworkReviews[homeworkReviews.length - 1] ?? null;
  const remedialExercises = getRemedialExercises().value;
  const reviewSummary = getStudentReviewSummary(userId);

  return {
    latestReview,
    remedialExercises,
    wrongQuestionCount: latestReview?.errors.length ?? 0,
    reviewSummary,
    growthHighlight: latestReview?.score && latestReview.score >= 75 ? "最近一次作业表现稳定，可进入更复杂结构训练。" : "建议优先完成补救练习，再进入下一轮作业。"
  };
}

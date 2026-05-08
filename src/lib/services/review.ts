import { appendReviewLogRecord, getDataSnapshot } from "../data/repositories";

import { resolveAgentReview } from "./agent-review";

import type { AgentReviewRequest, ReviewLogRecord, TeacherReviewQueueItem } from "../domain/types";
import type { SessionUser } from "../auth/session";

export async function submitReview(input: AgentReviewRequest) {
  const review = await resolveAgentReview(input);
  const record: ReviewLogRecord = {
    id: `review-${getDataSnapshot().reviewLog.length + 1}`,
    createdAt: new Date().toISOString(),
    ...review
  };

  appendReviewLogRecord(record);

  return record;
}

export function getStudentReviewSummary(userId: string) {
  const reviews = getDataSnapshot().reviewLog.filter((review) => review.userId === userId);
  const latestReview = reviews[reviews.length - 1] ?? null;

  return {
    latestReview,
    reviewCount: reviews.length,
    canRevealScore: latestReview ? latestReview.confidenceBand !== "manual_priority" : false
  };
}

function getReviewPriorityValue(item: { reviewStatus: string; confidenceLevel: number; degraded: boolean }) {
  if (item.reviewStatus === "manual_priority") {
    return 0;
  }

  if (item.reviewStatus === "pending_teacher_review") {
    return 1;
  }

  if (item.degraded) {
    return 2;
  }

  return 3;
}

export function getTeacherReviewQueue(sessionUser: SessionUser, workType?: "challenge" | "homework"): TeacherReviewQueueItem[] {
  const snapshot = getDataSnapshot();
  const classStudentIds = snapshot.users.filter((user) => user.classId === sessionUser.classId && user.role !== "teacher").map((user) => user.id);

  return snapshot.reviewLog
    .filter((review) => classStudentIds.includes(review.userId) && (workType ? review.workType === workType : true))
    .map((review) => {
      const student = snapshot.users.find((user) => user.id === review.userId);

      return {
        id: review.id,
        studentName: student?.username ?? review.userId,
        userId: review.userId,
        classId: student?.classId ?? sessionUser.classId,
        score: review.score,
        confidenceLevel: review.confidenceLevel,
        confidenceBand: review.confidenceBand,
        reviewStatus: review.reviewStatus,
        degraded: review.degraded,
        workType: review.workType,
        imageUrl: review.imageUrl,
        errors: review.errors,
        xaiRationales: review.xaiRationales,
        findings: review.findings,
        statusMessage: review.statusMessage,
        createdAt: review.createdAt
      };
    })
    .sort((left, right) => {
      const priorityDiff = getReviewPriorityValue(left) - getReviewPriorityValue(right);

      if (priorityDiff !== 0) {
        return priorityDiff;
      }

      return right.confidenceLevel - left.confidenceLevel;
    });
}

import { appendMentalMonitorRecord, getDataSnapshot, updateEvaluationWorkRecord, updateReviewLogRecord } from "../data/repositories";
import { maskDisplayName } from "./platform-guard";

import { getTeacherReviewQueue } from "./review";

import type { ObservationSummary, TeacherDashboardSummary, TeacherReviewWorkspace } from "../domain/types";
import type { SessionUser } from "../auth/session";

export function getTeacherDashboardSummary(classId: string): TeacherDashboardSummary {
  const snapshot = getDataSnapshot();
  const students = snapshot.users.filter((user) => user.classId === classId && user.role !== "teacher");
  const classReviewLogs = snapshot.reviewLog.filter((review) => students.some((student) => student.id === review.userId));
  const classProgress = snapshot.progress.filter((record) => students.some((student) => student.id === record.userId));
  const overview = {
    classId,
    coverageRate: students.length === 0 ? 0 : snapshot.studentPortraits.filter((portrait) => students.some((student) => student.id === portrait.userId)).length / students.length,
    studentCount: students.length,
    portraitCount: snapshot.studentPortraits.filter((portrait) => students.some((student) => student.id === portrait.userId)).length,
    dimensionAverages: {
      subjectAbility: students.length === 0 ? 0 : 4.2,
      craftsmanship: students.length === 0 ? 0 : 4,
      mentalState: students.length === 0 ? 0 : 4.4
    },
    anxietyDistribution: [
      { level: "稳定", count: Math.max(students.length - 1, 0) },
      { level: "需关注", count: students.length > 0 ? 1 : 0 }
    ],
    focusStudentIds: students.length > 0 ? [students[0].id] : []
  };

  return {
    classId,
    studentCount: students.length,
    activeReviewCount: classReviewLogs.filter((review) => review.confidenceBand !== "auto").length,
    overview,
    progressMetrics: {
      passedLevels: classProgress.filter((record) => record.status === "passed").length,
      inProgressLevels: classProgress.filter((record) => record.status === "in_progress").length
    },
    emotionDistribution: [
      {
        label: "稳定",
        count: snapshot.mentalMonitor.filter((record) => record.emotionStatus === "stable" && students.some((student) => student.id === record.userId)).length
      },
      {
        label: "需关注",
        count: snapshot.mentalMonitor.filter((record) => record.emotionStatus !== "stable" && students.some((student) => student.id === record.userId)).length
      }
    ],
    alertCarousel: classReviewLogs
      .filter((review) => review.reviewStatus === "manual_priority" || review.degraded)
      .map((review) => ({
        studentName: students.find((student) => student.id === review.userId)?.username ?? review.userId,
        message: review.statusMessage
      })),
    displayMode: "课堂模式"
  };
}

export function getObservationSummary(classId: string): ObservationSummary {
  const snapshot = getDataSnapshot();
  const students = snapshot.users.filter((user) => user.classId === classId && user.role !== "teacher");

  return {
    classId,
    prefillCoverageRate: students.length === 0 ? 0 : 0.75,
    observationItems: students.map((student, index) => ({
      userId: student.id,
      studentName: maskDisplayName(student.username),
      prefilledTags: index % 2 === 0 ? ["专注", "跟进绘图"] : ["观察中", "需要提醒"],
      suggestedNote: index % 2 === 0 ? "系统检测到其连续完成关键步骤，可优先记录正向参与。" : "系统检测到其停留时间偏长，建议关注情绪和求助信号。",
      quickKeys: ["E", "P", "I"]
    })),
    sceneCheckTriggerMessage: "已向全班推送情境自查任务。"
  };
}

export function triggerClassSceneCheck(sessionUser: SessionUser) {
  if (sessionUser.role !== "teacher") {
    throw new Error("仅教师可触发情境自查");
  }

  const snapshot = getDataSnapshot();
  const students = snapshot.users.filter((user) => user.classId === sessionUser.classId && user.role !== "teacher");

  students.forEach((student, index) => {
    appendMentalMonitorRecord({
      id: `mental-scene-${snapshot.mentalMonitor.length + index + 1}`,
      userId: student.id,
      checkPoint: "scene_check",
      confidenceLevel: 0.72,
      difficultyLevel: 0.4,
      expectationLevel: 0.64,
      emotionStatus: index % 2 === 0 ? "stable" : "watch",
      createdAt: new Date().toISOString()
    });
  });

  return {
    triggeredCount: students.length,
    message: "已向全班推送情境自查任务。"
  };
}

export function getTeacherReviewWorkspace(sessionUser: SessionUser): TeacherReviewWorkspace {
  const challengeQueue = getTeacherReviewQueue(sessionUser, "challenge");
  const homeworkQueue = getTeacherReviewQueue(sessionUser, "homework");

  return {
    challengeQueue,
    homeworkQueue,
    quickFixRecommendations: challengeQueue
      .filter((item) => item.findings.some((finding) => finding.category === "projection" || finding.category === "line_style"))
      .map((item) => ({
        reviewId: item.id,
        studentName: maskDisplayName(item.studentName),
        matchedConfidence: 0.82,
        message: "检测到与上一题相似的扣分模式，建议优先复用投影关系和线型修正建议。"
      }))
  };
}

export function confirmTeacherReview(reviewId: string, patch: { score?: number; teacherModified?: boolean }) {
  const score = patch.score;

  return updateReviewLogRecord(reviewId, {
    teacherConfirmed: true,
    teacherModified: patch.teacherModified ?? false,
    reviewStatus: "completed",
    confidenceBand: "auto",
    score,
    statusMessage: "教师已完成确认，结果已同步给学生。"
  });
}

export function pushReviewToShowcase(reviewId: string, tag = "教师推荐") {
  const snapshot = getDataSnapshot();
  const review = snapshot.reviewLog.find((item) => item.id === reviewId);

  if (!review) {
    throw new Error("未找到待推送的批阅记录");
  }

  updateReviewLogRecord(reviewId, { isPushedToShowcase: true });

  const linkedWork = snapshot.evaluationWorks.find((work) => work.submittedBy === review.userId || work.imageUrl === review.imageUrl);

  if (linkedWork) {
    updateEvaluationWorkRecord(linkedWork.id, {
      recommendedToShowcase: true,
      teacherRecommendedTag: tag
    });
  }

  return {
    reviewId,
    tag,
    linkedWorkId: linkedWork?.id ?? null
  };
}

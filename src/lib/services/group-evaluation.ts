import { appendEvaluationScoreRecord, getDataSnapshot, getUserById, updateEvaluationWorkRecord } from "../data/repositories";

import type { SessionUser } from "../auth/session";
import type { EvaluationWorkbenchSummary, GroupLeaderDashboard, GroupEvaluationScoreRecord } from "../domain/types";

function getTrimmedAverage(scores: number[]) {
  if (scores.length < 3) {
    return null;
  }

  const sorted = [...scores].sort((left, right) => left - right);
  const trimmed = sorted.slice(1, -1);

  if (trimmed.length === 0) {
    return null;
  }

  return trimmed.reduce((sum, score) => sum + score, 0) / trimmed.length;
}

export function getGroupLeaderDashboard(userId: string): GroupLeaderDashboard {
  const snapshot = getDataSnapshot();
  const user = getUserById(userId);

  if (!user || !user.isGroupLeader || !user.groupId) {
    return {
      canManage: false,
      candidateWorks: [],
      showcaseRecommendations: [],
      selectedEvaluationWork: null,
      progress: {
        submittedCount: 0,
        evaluatedCount: 0,
        completionRate: 0
      }
    };
  }

  const candidateWorks = snapshot.evaluationWorks
    .filter((work) => work.groupId === user.groupId)
    .sort((left, right) => (right.score ?? 0) - (left.score ?? 0));
  const showcaseRecommendations = candidateWorks.filter((work) => work.recommendedToShowcase);
  const selectedEvaluationWork = candidateWorks.find((work) => work.submittedToEvaluation) ?? null;
  const groupScores = snapshot.evaluationScores.filter((score) => candidateWorks.some((work) => work.id === score.workId));

  return {
    canManage: true,
    groupId: user.groupId,
    candidateWorks,
    showcaseRecommendations,
    selectedEvaluationWork,
    progress: {
      submittedCount: candidateWorks.filter((work) => work.submittedToEvaluation).length,
      evaluatedCount: groupScores.length,
      completionRate: candidateWorks.length === 0 ? 0 : groupScores.length / candidateWorks.length
    }
  };
}

export function recommendWorkToShowcase(sessionUser: SessionUser, workId: string) {
  const user = getUserById(sessionUser.id);

  if (!user?.isGroupLeader || !user.groupId) {
    throw new Error("仅组长可推荐作品到展示区");
  }

  const snapshot = getDataSnapshot();
  const work = snapshot.evaluationWorks.find((item) => item.id === workId && item.groupId === user.groupId);

  if (!work) {
    throw new Error("未找到当前小组作品");
  }

  return updateEvaluationWorkRecord(workId, {
    recommendedToShowcase: true
  });
}

export function submitGroupWorkToEvaluation(sessionUser: SessionUser, activityId: string, workId: string) {
  const user = getUserById(sessionUser.id);

  if (!user?.isGroupLeader || !user.groupId) {
    throw new Error("仅组长可提交参赛作品");
  }

  const snapshot = getDataSnapshot();
  const existing = snapshot.evaluationWorks.find(
    (work) => work.activityId === activityId && work.groupId === user.groupId && work.submittedToEvaluation && work.id !== workId
  );

  if (existing) {
    throw new Error("每个小组在同一互评活动中只能提交 1 个作品");
  }

  const work = snapshot.evaluationWorks.find((item) => item.id === workId && item.groupId === user.groupId && item.activityId === activityId);

  if (!work) {
    throw new Error("未找到可提交的作品");
  }

  return updateEvaluationWorkRecord(workId, {
    submittedToEvaluation: true
  });
}

export function submitAnonymousEvaluation(input: {
  activityId: string;
  workId: string;
  scorerId: string;
  totalScore: number;
  comment?: string;
}) {
  const snapshot = getDataSnapshot();
  const scorer = getUserById(input.scorerId);
  const work = snapshot.evaluationWorks.find((item) => item.id === input.workId && item.activityId === input.activityId);

  if (!scorer || !work) {
    throw new Error("互评对象不存在");
  }

  if (scorer.groupId && scorer.groupId === work.groupId) {
    throw new Error("不能评价本组作品");
  }

  const duplicate = snapshot.evaluationScores.find(
    (score) => score.activityId === input.activityId && score.workId === input.workId && score.scorerId === input.scorerId
  );

  if (duplicate) {
    throw new Error("同一学生对同一作品只能评价一次");
  }

  const record: GroupEvaluationScoreRecord = {
    id: `score-${snapshot.evaluationScores.length + 1}`,
    activityId: input.activityId,
    workId: input.workId,
    scorerId: input.scorerId,
    totalScore: input.totalScore,
    comment: input.comment,
    anonymous: true
  };

  appendEvaluationScoreRecord(record);

  return record;
}

export function getEvaluationWorkbenchSummary(userId: string): EvaluationWorkbenchSummary {
  const snapshot = getDataSnapshot();
  const user = getUserById(userId);
  const activeActivity = snapshot.evaluationActivities.find((activity) => activity.classId === user?.classId) ?? null;
  const dimensions = activeActivity ? snapshot.evaluationDimensions.filter((dimension) => dimension.activityId === activeActivity.id) : [];
  const visibleWorks = snapshot.evaluationWorks.filter(
    (work) => work.activityId === activeActivity?.id && work.groupId !== user?.groupId && work.submittedToEvaluation
  );

  return {
    activeActivity,
    dimensions,
    visibleWorks,
    scoreSummary: visibleWorks.map((work) => {
      const scores = snapshot.evaluationScores.filter((score) => score.workId === work.id).map((score) => score.totalScore);
      const averageScore = scores.length > 0 ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;

      return {
        workId: work.id,
        scoreCount: scores.length,
        averageScore,
        trimmedAverageScore: getTrimmedAverage(scores)
      };
    })
  };
}

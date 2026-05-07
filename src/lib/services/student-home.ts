import { getDataSnapshot, getUserById } from "../data/repositories";
import { getEvaluationWorkbenchSummary, getGroupLeaderDashboard } from "./group-evaluation";

export function getStudentHomeSummary(userId: string) {
  const snapshot = getDataSnapshot();
  const user = getUserById(userId);
  const evaluationActivity = snapshot.evaluationActivities[0] ?? null;
  const showcaseWorks = snapshot.evaluationWorks.filter((work) => work.classId === user?.classId && work.recommendedToShowcase);
  const workbench = getEvaluationWorkbenchSummary(userId);
  const leaderDashboard = getGroupLeaderDashboard(userId);
  const notifications = [
    "课前预习将于今晚 20:00 截止",
    "第 2 关批阅结果已进入教师复核",
    "互评活动明天开始，请提前准备参赛作品"
  ];

  return {
    user,
    showcaseCount: showcaseWorks.length,
    activeEvaluationTitle: evaluationActivity?.title ?? "暂无进行中的互评活动",
    showcaseWorks,
    evaluationVisibleWorkCount: workbench.visibleWorks.length,
    teacherRecommendedTag: evaluationActivity?.teacherRecommendedTag ?? "教师推荐",
    leaderDashboard,
    notificationCount: notifications.length,
    notifications
  };
}

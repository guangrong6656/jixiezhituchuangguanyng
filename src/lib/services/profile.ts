import { getDataSnapshot, getFallbackConfig, getStudentPortraitByUserId, getUserById } from "../data/repositories";
import type { SessionUser } from "../auth/session";
import { getGroupLeaderDashboard } from "./group-evaluation";

export function getMyPortraitProfile(userId: string) {
  const user = getUserById(userId);
  const portraitResult = getStudentPortraitByUserId(userId);
  const badgeReasons = getFallbackConfig("badgeReasonTemplates");
  const snapshot = getDataSnapshot();
  const badges = snapshot.badges.filter((badge) => badge.userId === userId);
  const evaluationScores = snapshot.evaluationScores.filter((score) => score.scorerId === userId);
  const leaderDashboard = getGroupLeaderDashboard(userId);

  return {
    user,
    portrait: portraitResult.portrait,
    triggerHistory: portraitResult.triggerHistory,
    badgeReasonTemplates: badgeReasons.value,
    badges,
    evaluationScores,
    leaderDashboard
  };
}

export function getStudentOwnPortrait(sessionUser: SessionUser) {
  if (sessionUser.role === "teacher") {
    return null;
  }

  return getMyPortraitProfile(sessionUser.id);
}

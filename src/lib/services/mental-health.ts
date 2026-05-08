import { appendMentalInterventionRecord, getDataSnapshot, getUserById } from "../data/repositories";

import type { MentalAlertItem, MentalAlertLevel, MentalAlertSummary, MentalInterventionRecord } from "../domain/types";
import type { SessionUser } from "../auth/session";

function ensureTeacherClassScope(sessionUser: SessionUser, classId: string) {
  if (sessionUser.role !== "teacher") {
    throw new Error("仅教师可查看心理预警数据");
  }

  const teacher = getUserById(sessionUser.id);

  if (!teacher || teacher.role !== "teacher" || teacher.classId !== classId || sessionUser.classId !== classId) {
    throw new Error("禁止访问非本人班级心理数据");
  }
}

function maskStudentName(name: string) {
  if (name.length <= 1) {
    return `${name}*`;
  }

  return `${name[0]}*${name[name.length - 1]}`;
}

function getAlertLevel(records: Array<{ confidenceLevel: number; difficultyLevel: number; emotionStatus: string }>): { level: MentalAlertLevel; score: number } {
  const score = records.reduce((sum, record) => {
    const base = (1 - record.confidenceLevel) * 0.4 + record.difficultyLevel * 0.4 + (record.emotionStatus === "stable" ? 0 : 0.2);
    return sum + base;
  }, 0) / Math.max(records.length, 1);

  if (score >= 0.8) {
    return { level: "critical", score };
  }

  if (score >= 0.65) {
    return { level: "high", score };
  }

  if (score >= 0.45) {
    return { level: "medium", score };
  }

  return { level: "low", score };
}

function buildGrowthInsight(userId: string) {
  const snapshot = getDataSnapshot();
  const reviews = snapshot.reviewLog.filter((review) => review.userId === userId);
  const latestReview = reviews[reviews.length - 1];

  if (latestReview?.reviewStatus === "manual_priority") {
    return "近期批阅与心理信号同时提示需重点关注，建议结合课堂干预与后续跟进。";
  }

  return "近期情绪波动与学习表现可联动观察，建议结合复盘结果持续跟进。";
}

export function getMentalAlertSummary(sessionUser: SessionUser): MentalAlertSummary {
  ensureTeacherClassScope(sessionUser, sessionUser.classId);

  const snapshot = getDataSnapshot();
  const students = snapshot.users.filter((user) => user.classId === sessionUser.classId && user.role !== "teacher");

  const alerts: MentalAlertItem[] = students.map((student) => {
    const records = snapshot.mentalMonitor.filter((record) => record.userId === student.id);
    const levelResult = getAlertLevel(records);
    const latest = records[records.length - 1];

    return {
      userId: student.id,
      maskedStudentName: maskStudentName(student.username),
      classId: student.classId,
      alertLevel: levelResult.level,
      alertScore: Number(levelResult.score.toFixed(2)),
      latestEmotionStatus: latest?.emotionStatus ?? "stable",
      interventionHistory: snapshot.mentalInterventions.filter((item) => item.userId === student.id),
      growthInsight: buildGrowthInsight(student.id)
    };
  });

  return {
    classId: sessionUser.classId,
    alerts: alerts.sort((left, right) => right.alertScore - left.alertScore),
    focusStudentIds: alerts.filter((item) => item.alertLevel === "high" || item.alertLevel === "critical").map((item) => item.userId),
    trendSummary: students.map((student) => ({
      userId: student.id,
      maskedStudentName: maskStudentName(student.username),
      checkpoints: snapshot.mentalMonitor
        .filter((record) => record.userId === student.id)
        .map((record) => ({
          checkPoint: record.checkPoint,
          emotionStatus: record.emotionStatus,
          confidenceLevel: record.confidenceLevel
        })),
      insight: buildGrowthInsight(student.id)
    }))
  };
}

export function createMentalIntervention(sessionUser: SessionUser, input: Omit<MentalInterventionRecord, "id" | "classId" | "createdAt">) {
  const student = getUserById(input.userId);

  if (!student) {
    throw new Error("目标学生不存在");
  }

  ensureTeacherClassScope(sessionUser, student.classId);

  const record: MentalInterventionRecord = {
    id: `intervention-${getDataSnapshot().mentalInterventions.length + 1}`,
    userId: input.userId,
    classId: student.classId,
    level: input.level,
    action: input.action,
    note: input.note,
    createdAt: new Date().toISOString()
  };

  appendMentalInterventionRecord(record);

  return record;
}

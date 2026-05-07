import { fallbackConfig } from "../config/fallback-data";
import {
  mockBadges,
  mockEvaluationActivities,
  mockEvaluationDimensions,
  mockEvaluationScores,
  mockEvaluationWorks,
  mockMentalInterventionRecords,
  mockMentalMonitorRecords,
  mockPortraits,
  mockProgressRecords,
  mockReviewLogs,
  mockUsers
} from "./mock-data";
import type {
  ClassPortraitOverview,
  ConfigSource,
  CreatePortraitInput,
  FallbackConfigKey,
  FallbackConfigMap,
  PortraitTriggerRecord,
  ReviewLogRecord,
  MentalInterventionRecord,
  StudentPortraitRecord,
  UserRecord
} from "../domain/types";

const mockPortraitTriggers: PortraitTriggerRecord[] = [
  {
    id: "trigger-1",
    userId: "student-demo",
    triggerType: "level_completed",
    status: "succeeded",
    levelId: "level-2",
    createdAt: "2026-05-07T10:00:00.000Z"
  }
];

type ConfigReadResult<K extends FallbackConfigKey> = {
  key: K;
  source: ConfigSource;
  value: FallbackConfigMap[K];
};

type PortraitReadResult = {
  portrait: StudentPortraitRecord | null;
  triggerHistory: PortraitTriggerRecord[];
};

type DataSnapshot = {
  users: UserRecord[];
  progress: typeof mockProgressRecords;
  mentalMonitor: typeof mockMentalMonitorRecords;
  mentalInterventions: typeof mockMentalInterventionRecords;
  reviewLog: typeof mockReviewLogs;
  studentPortraits: typeof mockPortraits;
  portraitTriggers: PortraitTriggerRecord[];
  badges: typeof mockBadges;
  evaluationActivities: typeof mockEvaluationActivities;
  evaluationDimensions: typeof mockEvaluationDimensions;
  evaluationWorks: typeof mockEvaluationWorks;
  evaluationScores: typeof mockEvaluationScores;
};

const snapshot: DataSnapshot = {
  users: structuredClone(mockUsers),
  progress: structuredClone(mockProgressRecords),
  mentalMonitor: structuredClone(mockMentalMonitorRecords),
  mentalInterventions: structuredClone(mockMentalInterventionRecords),
  reviewLog: structuredClone(mockReviewLogs),
  studentPortraits: structuredClone(mockPortraits),
  portraitTriggers: structuredClone(mockPortraitTriggers),
  badges: structuredClone(mockBadges),
  evaluationActivities: structuredClone(mockEvaluationActivities),
  evaluationDimensions: structuredClone(mockEvaluationDimensions),
  evaluationWorks: structuredClone(mockEvaluationWorks),
  evaluationScores: structuredClone(mockEvaluationScores)
};

export function resetDataSnapshot() {
  snapshot.users = structuredClone(mockUsers);
  snapshot.progress = structuredClone(mockProgressRecords);
  snapshot.mentalMonitor = structuredClone(mockMentalMonitorRecords);
  snapshot.mentalInterventions = structuredClone(mockMentalInterventionRecords);
  snapshot.reviewLog = structuredClone(mockReviewLogs);
  snapshot.studentPortraits = structuredClone(mockPortraits);
  snapshot.portraitTriggers = structuredClone(mockPortraitTriggers);
  snapshot.badges = structuredClone(mockBadges);
  snapshot.evaluationActivities = structuredClone(mockEvaluationActivities);
  snapshot.evaluationDimensions = structuredClone(mockEvaluationDimensions);
  snapshot.evaluationWorks = structuredClone(mockEvaluationWorks);
  snapshot.evaluationScores = structuredClone(mockEvaluationScores);
}

export function getFallbackConfig<K extends FallbackConfigKey>(key: K): ConfigReadResult<K> {
  return {
    key,
    source: "fallback",
    value: fallbackConfig[key]
  };
}

export function getUserById(userId: string) {
  return snapshot.users.find((user) => user.id === userId) ?? null;
}

export function updateUserRecord(userId: string, patch: Partial<UserRecord>) {
  const user = snapshot.users.find((item) => item.id === userId);

  if (!user) {
    return null;
  }

  Object.assign(user, patch);

  return user;
}

export function appendUserRecord(user: UserRecord) {
  snapshot.users.push(user);
}

export function appendProgressRecord(record: (typeof mockProgressRecords)[number]) {
  snapshot.progress.push(record);
}

export function appendReviewLogRecord(record: ReviewLogRecord) {
  snapshot.reviewLog.push(record);
}

export function appendEvaluationScoreRecord(record: (typeof mockEvaluationScores)[number]) {
  snapshot.evaluationScores.push(record);
}

export function updateEvaluationWorkRecord(workId: string, patch: Partial<(typeof mockEvaluationWorks)[number]>) {
  const work = snapshot.evaluationWorks.find((item) => item.id === workId);

  if (!work) {
    return null;
  }

  Object.assign(work, patch);

  return work;
}

export function updateReviewLogRecord(reviewId: string, patch: Partial<ReviewLogRecord>) {
  const reviewLog = snapshot.reviewLog.find((item) => item.id === reviewId);

  if (!reviewLog) {
    return null;
  }

  Object.assign(reviewLog, patch);

  return reviewLog;
}

export function appendMentalMonitorRecord(record: (typeof mockMentalMonitorRecords)[number]) {
  snapshot.mentalMonitor.push(record);
}

export function appendMentalInterventionRecord(record: MentalInterventionRecord) {
  snapshot.mentalInterventions.push(record);
}

export function getStudentsByClassId(classId: string) {
  return snapshot.users.filter((user) => user.classId === classId && user.role !== "teacher");
}

export function getStudentPortraitByUserId(userId: string): PortraitReadResult {
  const portraits = snapshot.studentPortraits.filter((portrait) => portrait.userId === userId);
  const latestPortrait = portraits.length > 0 ? portraits[portraits.length - 1] : null;
  const triggerHistory = snapshot.portraitTriggers.filter((trigger) => trigger.userId === userId);

  return {
    portrait: latestPortrait,
    triggerHistory
  };
}

export function createStudentPortrait(input: CreatePortraitInput) {
  const generatedAt = new Date().toISOString();
  const portrait: StudentPortraitRecord = {
    id: `portrait-${snapshot.studentPortraits.length + 1}`,
    userId: input.userId,
    levelId: input.levelId,
    generatedAt,
    source: input.source ?? "agent",
    core: input.core,
    extension: input.extension
  };

  const triggerRecord: PortraitTriggerRecord = {
    id: `trigger-${snapshot.portraitTriggers.length + 1}`,
    userId: input.userId,
    triggerType: input.triggerType,
    status: "succeeded",
    levelId: input.levelId,
    createdAt: generatedAt
  };

  snapshot.studentPortraits.push(portrait);
  snapshot.portraitTriggers.push(triggerRecord);

  return {
    portrait,
    triggerRecord
  };
}

export function getClassPortraitOverview(classId: string): ClassPortraitOverview {
  const students = snapshot.users.filter((user) => user.classId === classId && user.role !== "teacher");
  const portraits = snapshot.studentPortraits.filter((portrait) => students.some((student) => student.id === portrait.userId));

  return {
    classId,
    coverageRate: students.length === 0 ? 0 : portraits.length / students.length,
    studentCount: students.length,
    portraitCount: portraits.length,
    dimensionAverages: {
      subjectAbility: portraits.length === 0 ? 0 : 4.2,
      craftsmanship: portraits.length === 0 ? 0 : 4,
      mentalState: portraits.length === 0 ? 0 : 4.4
    },
    anxietyDistribution: [
      { level: "稳定", count: Math.max(students.length - 1, 0) },
      { level: "需关注", count: students.length > 0 ? 1 : 0 }
    ],
    focusStudentIds: portraits.length > 0 ? [portraits[0].userId] : []
  };
}

export function getDataSnapshot() {
  return snapshot;
}

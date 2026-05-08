import type { SessionUser } from "../auth/session";
import { createStudentPortrait, getClassPortraitOverview, getStudentPortraitByUserId, getStudentsByClassId, getUserById } from "../data/repositories";
import { getDataSnapshot } from "../data/repositories";
import type { ClassPortraitOverview, CreatePortraitInput, PortraitCore, PortraitExtension, PortraitSummaryContext, PortraitTriggerType } from "../domain/types";

function ensureTeacherAccess(sessionUser: SessionUser, classId: string) {
  if (sessionUser.role !== "teacher") {
    throw new Error("仅教师可访问画像教师接口");
  }

  if (sessionUser.classId !== classId) {
    throw new Error("禁止访问非本人班级画像数据");
  }
}

function buildDefaultPortraitCore(userName: string): PortraitCore {
  return {
    subjectAbility: `${userName} 已具备基础视图识别能力，后续需要继续强化复杂结构的投影转换。`,
    craftsmanship: `${userName} 的绘图规范性在持续提升，建议继续加强线型统一和局部细节控制。`,
    mentalState: `${userName} 当前整体学习状态稳定，面对难点时需要更多分步引导与正向反馈。`
  };
}

function scoreText(score?: number) {
  return typeof score === "number" ? `${score} 分` : "暂无分数";
}

export function collectPortraitSummaryContext(userId: string, triggerType: PortraitTriggerType, levelId?: string): PortraitSummaryContext {
  const snapshot = getDataSnapshot();
  const user = getUserById(userId);

  if (!user) {
    throw new Error("目标学生不存在");
  }

  const progressRecords = snapshot.progress.filter((item) => item.userId === userId);
  const latestProgress = progressRecords[progressRecords.length - 1] ?? null;
  const mentalRecords = snapshot.mentalMonitor.filter((item) => item.userId === userId);
  const latestMentalState = mentalRecords[mentalRecords.length - 1] ?? null;
  const reviewLogs = snapshot.reviewLog.filter((item) => item.userId === userId);
  const latestReview = reviewLogs[reviewLogs.length - 1] ?? null;

  return {
    userId,
    classId: user.classId,
    triggerType,
    levelId,
    latestProgress:
      latestProgress === null
        ? null
        : {
            levelId: latestProgress.levelId,
            status: latestProgress.status,
            score: latestProgress.score,
            attemptCount: latestProgress.attemptCount
          },
    latestMentalState:
      latestMentalState === null
        ? null
        : {
            emotionStatus: latestMentalState.emotionStatus,
            confidenceLevel: latestMentalState.confidenceLevel,
            difficultyLevel: latestMentalState.difficultyLevel
          },
    latestReview:
      latestReview === null
        ? null
        : {
            reviewStatus: latestReview.reviewStatus,
            score: latestReview.score,
            confidenceLevel: latestReview.confidenceLevel,
            errors: latestReview.errors
          }
  };
}

export function buildPortraitFromSummary(context: PortraitSummaryContext): { core: PortraitCore; extension: PortraitExtension } {
  const student = getUserById(context.userId);

  if (!student) {
    throw new Error("目标学生不存在");
  }

  const latestProgressText = context.latestProgress
    ? `${context.latestProgress.levelId} ${context.latestProgress.status}，${scoreText(context.latestProgress.score)}，尝试 ${context.latestProgress.attemptCount} 次`
    : "暂无最近闯关记录";
  const latestMentalText = context.latestMentalState
    ? `${context.latestMentalState.emotionStatus}，置信 ${Math.round(context.latestMentalState.confidenceLevel * 100)}%，难度感受 ${Math.round(context.latestMentalState.difficultyLevel * 100)}%`
    : "暂无心理监测记录";
  const latestReviewText = context.latestReview
    ? `${context.latestReview.reviewStatus}，${scoreText(context.latestReview.score)}，错误项 ${context.latestReview.errors.join("、") || "暂无"}`
    : "暂无批阅记录";

  return {
    core: {
      subjectAbility: `${student.username} 在${latestProgressText}的基础上，当前对机械制图任务的掌握度正在逐步建立。`,
      craftsmanship: `${student.username} 最近一次批阅表现为${latestReviewText}，建议继续围绕线型规范与投影关系进行强化。`,
      mentalState: `${student.username} 当前心理状态信号为${latestMentalText}，建议结合触发场景 ${context.triggerType} 做持续跟进。`
    },
    extension: {
      learningProgress: latestProgressText,
      skillTags: context.latestReview?.errors.slice(0, 2) ?? [],
      growthTags: [context.triggerType, context.latestMentalState?.emotionStatus ?? "stable"],
      recommendations: [
        "优先复盘最近一次错误项并完成针对性修正。",
        "将课堂观察与心理监测记录结合后再决定是否追加干预。"
      ]
    }
  };
}

export function buildClassPortraitOverview(classId: string): ClassPortraitOverview {
  const snapshot = getDataSnapshot();
  const students = snapshot.users.filter((user) => user.classId === classId && user.role !== "teacher");
  const portraits = snapshot.studentPortraits.filter((portrait) => students.some((student) => student.id === portrait.userId));
  const mentalRecords = snapshot.mentalMonitor.filter((record) => students.some((student) => student.id === record.userId));

  return {
    classId,
    coverageRate: students.length === 0 ? 0 : portraits.length / students.length,
    studentCount: students.length,
    portraitCount: portraits.length,
    dimensionAverages: {
      subjectAbility: portraits.length === 0 ? 0 : 4.2,
      craftsmanship: portraits.length === 0 ? 0 : 4,
      mentalState: portraits.length === 0 ? 0 : 4.3
    },
    anxietyDistribution: [
      { level: "稳定", count: mentalRecords.filter((item) => item.emotionStatus === "stable").length },
      { level: "需关注", count: mentalRecords.filter((item) => item.emotionStatus !== "stable").length }
    ],
    focusStudentIds: mentalRecords.filter((item) => item.emotionStatus !== "stable").map((item) => item.userId)
  };
}

export function queryTeacherPortrait(sessionUser: SessionUser, studentUserId: string) {
  const student = getUserById(studentUserId);

  if (!student) {
    throw new Error("目标学生不存在");
  }

  ensureTeacherAccess(sessionUser, student.classId);

  const result = getStudentPortraitByUserId(studentUserId);

  return {
    student,
    portrait: result.portrait,
    triggerHistory: result.triggerHistory,
    querySource: "teacher_query"
  };
}

export function generateTeacherPortrait(
  sessionUser: SessionUser,
  input: {
    studentUserId: string;
    triggerType: PortraitTriggerType;
    levelId?: string;
    core?: PortraitCore;
    extension?: PortraitExtension;
  }
) {
  const student = getUserById(input.studentUserId);

  if (!student) {
    throw new Error("目标学生不存在");
  }

  ensureTeacherAccess(sessionUser, student.classId);

  const summary = collectPortraitSummaryContext(student.id, input.triggerType, input.levelId);
  const portraitPayload = buildPortraitFromSummary(summary);

  const createInput: CreatePortraitInput = {
    userId: student.id,
    classId: student.classId,
    triggerType: input.triggerType,
    levelId: input.levelId,
    core: input.core ?? portraitPayload.core ?? buildDefaultPortraitCore(student.username),
    extension: input.extension ?? portraitPayload.extension
  };

  const created = createStudentPortrait(createInput);

  return {
    student,
    portrait: created.portrait,
    triggerRecord: created.triggerRecord
  };
}

export function generateBatchTeacherPortrait(
  sessionUser: SessionUser,
  input: {
    classId: string;
    studentUserIds?: string[];
    triggerType: PortraitTriggerType;
  }
) {
  ensureTeacherAccess(sessionUser, input.classId);

  const students = getStudentsByClassId(input.classId).filter((student) => {
    if (!input.studentUserIds || input.studentUserIds.length === 0) {
      return true;
    }

    return input.studentUserIds.includes(student.id);
  });

  const created = students.map((student) =>
    {
      const summary = collectPortraitSummaryContext(student.id, input.triggerType);
      const portraitPayload = buildPortraitFromSummary(summary);

      return createStudentPortrait({
        userId: student.id,
        classId: student.classId,
        triggerType: input.triggerType,
        core: portraitPayload.core,
        extension: portraitPayload.extension
      });
    }
  );

  return {
    classId: input.classId,
    requestedCount: students.length,
    createdCount: created.length,
    overview: buildClassPortraitOverview(input.classId),
    portraits: created.map((item) => item.portrait)
  };
}

export function generatePortraitForTrigger(
  sessionUser: SessionUser,
  input: {
    studentUserId: string;
    triggerType: PortraitTriggerType;
    levelId?: string;
    simulateFailure?: boolean;
  }
) {
  const student = getUserById(input.studentUserId);

  if (!student) {
    throw new Error("目标学生不存在");
  }

  ensureTeacherAccess(sessionUser, student.classId);

  const summary = collectPortraitSummaryContext(student.id, input.triggerType, input.levelId);
  const portraitPayload = buildPortraitFromSummary(summary);

  if (input.simulateFailure) {
    return createStudentPortrait({
      userId: student.id,
      classId: student.classId,
      triggerType: input.triggerType,
      levelId: input.levelId,
      core: portraitPayload.core,
      extension: portraitPayload.extension,
      triggerStatus: "failed",
      triggerErrorMessage: "画像生成写入失败",
      retryContext: JSON.stringify({ triggerType: input.triggerType, levelId: input.levelId ?? null })
    });
  }

  return createStudentPortrait({
    userId: student.id,
    classId: student.classId,
    triggerType: input.triggerType,
    levelId: input.levelId,
    core: portraitPayload.core,
    extension: portraitPayload.extension
  });
}

export function getTeacherClassPortraitOverview(sessionUser: SessionUser, classId?: string) {
  const targetClassId = classId ?? sessionUser.classId;

  ensureTeacherAccess(sessionUser, targetClassId);
  return buildClassPortraitOverview(targetClassId);
}

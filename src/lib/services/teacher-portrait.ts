import type { SessionUser } from "../auth/session";
import { createStudentPortrait, getClassPortraitOverview, getStudentPortraitByUserId, getStudentsByClassId, getUserById } from "../data/repositories";
import type { CreatePortraitInput, PortraitCore, PortraitExtension, PortraitTriggerType } from "../domain/types";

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

  const createInput: CreatePortraitInput = {
    userId: student.id,
    classId: student.classId,
    triggerType: input.triggerType,
    levelId: input.levelId,
    core: input.core ?? buildDefaultPortraitCore(student.username),
    extension: input.extension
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
    createStudentPortrait({
      userId: student.id,
      classId: student.classId,
      triggerType: input.triggerType,
      core: buildDefaultPortraitCore(student.username)
    })
  );

  return {
    classId: input.classId,
    requestedCount: students.length,
    createdCount: created.length,
    overview: getClassPortraitOverview(input.classId),
    portraits: created.map((item) => item.portrait)
  };
}

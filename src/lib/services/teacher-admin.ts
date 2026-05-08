import {
  appendGroupRecord,
  appendLevelConfigRecord,
  appendModelLibraryRecord,
  appendPreLessonQuestionRecord,
  appendPreLessonVideoRecord,
  appendStudentImportRecord,
  appendUserRecord,
  getDataSnapshot,
  getUserById,
  updateGroupRecord,
  updateLevelConfigRecord,
  updateUserRecord
} from "../data/repositories";
import { validateRemoteAssetUrl, validateTextInput, validateUploadMetadata } from "./platform-guard";

import type {
  ClassManagementSummary,
  CourseConfigSummary,
  GroupRecord,
  LevelConfigRecord,
  ModelLibrarySummary,
  PreviewManagementSummary,
  StudentImportRecord
} from "../domain/types";
import type { SessionUser } from "../auth/session";

function assertTeacherScope(sessionUser: SessionUser, classId = sessionUser.classId) {
  const teacher = getUserById(sessionUser.id);

  if (!teacher || teacher.role !== "teacher" || teacher.classId !== sessionUser.classId || teacher.classId !== classId) {
    throw new Error("仅教师可访问本人班级后台资源");
  }
}

function parseStudentImportText(content: string) {
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(/[,	]/).map((part) => part.trim()));
}

export function getClassManagementSummary(sessionUser: SessionUser): ClassManagementSummary {
  assertTeacherScope(sessionUser);

  const snapshot = getDataSnapshot();

  return {
    classId: sessionUser.classId,
    importHistory: snapshot.studentImports.filter((item) => item.classId === sessionUser.classId),
    groups: snapshot.groups.filter((group) => group.classId === sessionUser.classId),
    students: snapshot.users.filter((user) => user.classId === sessionUser.classId && user.role !== "teacher")
  };
}

export function importStudentsFromText(sessionUser: SessionUser, content: string) {
  assertTeacherScope(sessionUser);

  validateTextInput(content, "导入内容", { maxLength: 4000 });

  const rows = parseStudentImportText(content);
  const imported: StudentImportRecord[] = [];

  rows.forEach((row, index) => {
    const [studentNo, username] = row;
    const id = `import-${getDataSnapshot().studentImports.length + imported.length + 1}`;

    if (!studentNo || !username) {
      const failedRecord: StudentImportRecord = {
        id,
        classId: sessionUser.classId,
        studentNo: studentNo ?? "",
        username: username ?? "",
        password: "123456",
        status: "failed",
        errorMessage: "每行至少需要学号和姓名两列",
        createdAt: new Date().toISOString()
      };

      appendStudentImportRecord(failedRecord);
      imported.push(failedRecord);
      return;
    }

    const record: StudentImportRecord = {
      id,
      classId: sessionUser.classId,
      studentNo,
      username,
      password: "123456",
      status: "imported",
      createdAt: new Date().toISOString()
    };

    appendStudentImportRecord(record);
    appendUserRecord({
      id: `student-import-${index + 1}-${studentNo}`,
      username,
      role: "student",
      classId: sessionUser.classId,
      isGroupLeader: false,
      previewCompletionRate: 0
    });
    imported.push(record);
  });

  return imported;
}

export function assignGroupLeader(sessionUser: SessionUser, groupId: string, leaderId: string) {
  assertTeacherScope(sessionUser);

  const group = getDataSnapshot().groups.find((item) => item.id === groupId && item.classId === sessionUser.classId);
  const leader = getUserById(leaderId);

  if (!group || !leader || leader.classId !== sessionUser.classId) {
    throw new Error("分组或组长候选人不存在");
  }

  const previousLeader = group.leaderId ? getUserById(group.leaderId) : null;

  if (previousLeader) {
    updateUserRecord(previousLeader.id, { isGroupLeader: false, role: "student" });
  }

  updateGroupRecord(groupId, { leaderId });
  updateUserRecord(leaderId, { isGroupLeader: true, role: "group_leader", groupId });

  return getDataSnapshot().groups.find((item) => item.id === groupId) as GroupRecord;
}

export function createGroup(sessionUser: SessionUser, input: { groupName: string; memberIds: string[] }) {
  assertTeacherScope(sessionUser);

  const groupName = validateTextInput(input.groupName, "分组名称", { maxLength: 20 });

  const record: GroupRecord = {
    id: `group-${getDataSnapshot().groups.length + 1}`,
    classId: sessionUser.classId,
    groupName,
    memberIds: input.memberIds,
    createdAt: new Date().toISOString()
  };

  appendGroupRecord(record);

  input.memberIds.forEach((memberId) => {
    updateUserRecord(memberId, { groupId: record.id });
  });

  return record;
}

export function getCourseConfigSummary(sessionUser: SessionUser): CourseConfigSummary {
  assertTeacherScope(sessionUser);

  const configs = getDataSnapshot().levelConfigs;

  return {
    activeConfigs: configs.filter((config) => config.isActive),
    versionOptions: [...new Set(configs.map((config) => config.version))]
  };
}

export function saveLevelConfig(sessionUser: SessionUser, input: Omit<LevelConfigRecord, "id" | "createdAt">) {
  assertTeacherScope(sessionUser);

  const version = validateTextInput(input.version, "版本名称", { maxLength: 20 });

  const record: LevelConfigRecord = {
    id: `level-config-${getDataSnapshot().levelConfigs.length + 1}`,
    createdAt: new Date().toISOString(),
    ...input,
    version
  };

  appendLevelConfigRecord(record);
  return record;
}

export function updatePassingScore(sessionUser: SessionUser, configId: string, passingScore: number) {
  assertTeacherScope(sessionUser);

  if (passingScore < 0 || passingScore > 100) {
    throw new Error("动态及格线必须在 0 到 100 之间");
  }

  const updated = updateLevelConfigRecord(configId, { passingScore });

  if (!updated) {
    throw new Error("未找到待更新的关卡配置");
  }

  return updated;
}

export function getModelLibrarySummary(sessionUser: SessionUser): ModelLibrarySummary {
  assertTeacherScope(sessionUser);

  const models = getDataSnapshot().modelLibrary.filter((item) => item.classId === sessionUser.classId);

  return {
    classId: sessionUser.classId,
    models,
    categories: [...new Set(models.map((item) => item.category))]
  };
}

export function uploadModelMetadata(sessionUser: SessionUser, input: { name: string; format: "step" | "glb" | "obj"; url: string; category: string; tags: string[] }) {
  assertTeacherScope(sessionUser);

  const name = validateTextInput(input.name, "模型名称", { maxLength: 40 });
  const category = validateTextInput(input.category, "模型分类", { maxLength: 20 });
  const url = validateRemoteAssetUrl(input.url, "模型地址");
  validateUploadMetadata({
    fileName: `${name}.${input.format}`,
    mimeType: `model/${input.format}`,
    size: 1,
    maxSize: 50 * 1024 * 1024,
    allowedMimeTypes: ["model/step", "model/glb", "model/obj"]
  });

  const record = {
    id: `model-${getDataSnapshot().modelLibrary.length + 1}`,
    classId: sessionUser.classId,
    name,
    format: input.format,
    url,
    category,
    tags: input.tags,
    uploadedBy: sessionUser.id,
    createdAt: new Date().toISOString()
  } as const;

  appendModelLibraryRecord(record);
  return record;
}

export function getPreviewManagementSummary(sessionUser: SessionUser): PreviewManagementSummary {
  assertTeacherScope(sessionUser);

  const snapshot = getDataSnapshot();
  const questions = snapshot.preLessonQuestions.filter((item) => item.classId === sessionUser.classId);

  return {
    classId: sessionUser.classId,
    videos: snapshot.preLessonVideos.filter((item) => item.classId === sessionUser.classId),
    questions,
    aiDraftQuestions: questions.filter((item) => item.aiGenerated)
  };
}

export function addPreviewVideo(sessionUser: SessionUser, input: { title: string; url: string; duration: number; order: number }) {
  assertTeacherScope(sessionUser);

  const title = validateTextInput(input.title, "视频标题", { maxLength: 40 });
  const url = validateRemoteAssetUrl(input.url, "视频地址");

  const record = {
    id: `preview-video-${getDataSnapshot().preLessonVideos.length + 1}`,
    classId: sessionUser.classId,
    title,
    url,
    duration: input.duration,
    order: input.order,
    isActive: true,
    createdAt: new Date().toISOString()
  } as const;

  appendPreLessonVideoRecord(record);
  return record;
}

export function addPreviewQuestion(sessionUser: SessionUser, input: { question: string; options: string[]; correctAnswer: number; explanation?: string; aiGenerated?: boolean }) {
  assertTeacherScope(sessionUser);

  const question = validateTextInput(input.question, "题目内容", { maxLength: 120 });

  if (input.options.length < 2) {
    throw new Error("预习题至少需要两个选项");
  }

  const options = input.options.map((item, index) => validateTextInput(item, `选项${index + 1}`, { maxLength: 40 }));

  const record = {
    id: `preview-question-${getDataSnapshot().preLessonQuestions.length + 1}`,
    classId: sessionUser.classId,
    question,
    options,
    correctAnswer: input.correctAnswer,
    explanation: input.explanation,
    aiGenerated: input.aiGenerated ?? false,
    isActive: true,
    createdAt: new Date().toISOString()
  } as const;

  appendPreLessonQuestionRecord(record);
  return record;
}

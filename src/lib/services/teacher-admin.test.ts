import test from "node:test";
import assert from "node:assert/strict";

import { getDataSnapshot, resetDataSnapshot } from "../data/repositories";
import {
  addPreviewQuestion,
  addPreviewVideo,
  assignGroupLeader,
  getClassManagementSummary,
  getCourseConfigSummary,
  getModelLibrarySummary,
  getPreviewManagementSummary,
  importStudentsFromText,
  saveLevelConfig,
  updatePassingScore,
  uploadModelMetadata
} from "./teacher-admin";

const teacherSession = {
  id: "teacher-demo",
  role: "teacher" as const,
  classId: "class-2401"
};

test.beforeEach(() => {
  resetDataSnapshot();
});

test("class management imports valid students and marks invalid rows as failed", () => {
  const result = importStudentsFromText(teacherSession, "240201,赵同学\n240202\n240203,钱同学");
  const summary = getClassManagementSummary(teacherSession);

  assert.equal(result.length, 3);
  assert.equal(result.some((item) => item.status === "failed"), true);
  assert.equal(summary.importHistory.length >= 5, true);
});

test("assignGroupLeader upgrades the selected member to group leader", () => {
  const updatedGroup = assignGroupLeader(teacherSession, "group-b", "student-peer-1");
  const student = getDataSnapshot().users.find((item) => item.id === "student-peer-1");

  assert.equal(updatedGroup.leaderId, "student-peer-1");
  assert.equal(student?.role, "group_leader");
  assert.equal(student?.isGroupLeader, true);
});

test("course config saves template and updates passing score with range validation", () => {
  const saved = saveLevelConfig(teacherSession, {
    levelId: "level-5",
    version: "挑战版",
    passingScore: 70,
    timeLimit: 30,
    maxAttempts: 0,
    config: { focus: "剖视表达" },
    isActive: true
  });
  const updated = updatePassingScore(teacherSession, saved.id, 75);
  const summary = getCourseConfigSummary(teacherSession);

  assert.equal(updated.passingScore, 75);
  assert.equal(summary.activeConfigs.some((item) => item.id === saved.id), true);
  assert.throws(() => updatePassingScore(teacherSession, saved.id, 120), /动态及格线必须在 0 到 100 之间/);
});

test("model library accepts allowed metadata and groups categories", () => {
  const uploaded = uploadModelMetadata(teacherSession, {
    name: "轴套模型",
    format: "step",
    url: "https://example.com/models/shaft.step",
    category: "轴套类",
    tags: ["轴套", "训练"]
  });
  const summary = getModelLibrarySummary(teacherSession);

  assert.equal(uploaded.format, "step");
  assert.equal(summary.models.some((item) => item.id === uploaded.id), true);
  assert.equal(summary.categories.includes("轴套类"), true);
});

test("preview management stores videos, ai drafts and validates question options", () => {
  addPreviewVideo(teacherSession, {
    title: "组合体拆解微课",
    url: "https://example.com/videos/lesson-2.mp4",
    duration: 360,
    order: 2
  });
  const question = addPreviewQuestion(teacherSession, {
    question: "哪种线型常用于不可见轮廓？",
    options: ["实线", "虚线", "中心线"],
    correctAnswer: 1,
    aiGenerated: true
  });
  const summary = getPreviewManagementSummary(teacherSession);

  assert.equal(summary.videos.length >= 2, true);
  assert.equal(summary.aiDraftQuestions.some((item) => item.id === question.id), true);
  assert.throws(
    () => addPreviewQuestion(teacherSession, { question: "无效题目", options: ["A"], correctAnswer: 0 }),
    /预习题至少需要两个选项/
  );
});

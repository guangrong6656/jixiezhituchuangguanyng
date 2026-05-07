import test from "node:test";
import assert from "node:assert/strict";

import { appendProgressRecord, appendUserRecord, resetDataSnapshot, updateUserRecord } from "../data/repositories";
import { getChallengeOverview } from "./challenge";

test.beforeEach(() => {
  resetDataSnapshot();
});

test("locks level 1 when preview completion is below 80 percent", () => {
  appendUserRecord({
    id: "student-preview-low",
    username: "预习未完成同学",
    role: "student",
    classId: "class-2401",
    groupId: "group-b",
    isGroupLeader: false,
    previewCompletionRate: 0.79
  });

  const levels = getChallengeOverview("student-preview-low");

  assert.equal(levels[0]?.status, "locked");
  assert.equal(levels[1]?.status, "locked");
});

test("unlocks next level when previous level is passed", () => {
  const levels = getChallengeOverview("student-demo");

  assert.equal(levels[0]?.status, "passed");
  assert.equal(levels[1]?.status, "in_progress");
  assert.equal(levels[2]?.status, "locked");
});

test("keeps failed level retryable with existing attempt count", () => {
  appendUserRecord({
    id: "student-retry",
    username: "重试同学",
    role: "student",
    classId: "class-2401",
    groupId: "group-c",
    isGroupLeader: false,
    previewCompletionRate: 0.95
  });

  appendProgressRecord({
    userId: "student-retry",
    courseId: "mechanical-drawing-camp",
    levelId: "level-1",
    status: "failed",
    score: 52,
    attemptCount: 3
  });

  const levels = getChallengeOverview("student-retry");

  assert.equal(levels[0]?.status, "failed");
  assert.equal(levels[0]?.attemptCount, 3);
  assert.equal(levels[1]?.status, "locked");
});

test("unlocks level 1 when preview completion reaches 80 percent", () => {
  appendUserRecord({
    id: "student-preview-ready",
    username: "预习达标同学",
    role: "student",
    classId: "class-2401",
    groupId: "group-d",
    isGroupLeader: false,
    previewCompletionRate: 0.8
  });

  const levels = getChallengeOverview("student-preview-ready");

  assert.equal(levels[0]?.status, "unlocked");
});

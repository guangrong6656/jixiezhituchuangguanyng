import test from "node:test";
import assert from "node:assert/strict";

import { resetDataSnapshot, updateReviewLogRecord } from "../data/repositories";
import { confirmTeacherReview, getObservationSummary, getTeacherDashboardSummary, getTeacherReviewWorkspace, pushReviewToShowcase, triggerClassSceneCheck } from "./teacher-workbench";

const teacherSession = {
  id: "teacher-demo",
  role: "teacher" as const,
  classId: "class-2401"
};

test.beforeEach(() => {
  resetDataSnapshot();
});

test("teacher review workspace keeps pending and manual items highlighted first", () => {
  updateReviewLogRecord("review-1", {
    reviewStatus: "manual_priority",
    confidenceBand: "manual_priority",
    confidenceLevel: 0.42,
    score: undefined
  });

  const workspace = getTeacherReviewWorkspace(teacherSession);

  assert.equal(workspace.challengeQueue[0]?.reviewStatus, "manual_priority");
});

test("teacher review workspace exposes quick fix recommendations for similar deduction patterns", () => {
  const workspace = getTeacherReviewWorkspace(teacherSession);

  assert.equal(workspace.quickFixRecommendations.length > 0, true);
  assert.equal(workspace.quickFixRecommendations[0]?.matchedConfidence >= 0.8, true);
});

test("pushReviewToShowcase updates linked work recommendation state", () => {
  const result = pushReviewToShowcase("review-1", "教师精选");

  assert.equal(result.linkedWorkId, "work-1");

  const dashboard = getTeacherDashboardSummary("class-2401");
  assert.equal(dashboard.studentCount > 0, true);
});

test("confirmTeacherReview marks review as completed and teacher confirmed", () => {
  const updated = confirmTeacherReview("review-1", {
    score: 82,
    teacherModified: true
  });

  assert.equal(updated?.teacherConfirmed, true);
  assert.equal(updated?.teacherModified, true);
  assert.equal(updated?.reviewStatus, "completed");
});

test("triggerClassSceneCheck creates class-wide scene check records", () => {
  const triggered = triggerClassSceneCheck(teacherSession);
  const observation = getObservationSummary("class-2401");

  assert.equal(triggered.triggeredCount > 0, true);
  assert.equal(observation.prefillCoverageRate >= 0.7, true);
  assert.equal(observation.observationItems.length > 0, true);
});

import test from "node:test";
import assert from "node:assert/strict";

import { createDegradedReviewResult, createMockAgentReviewTransport, getConfidenceBand, getReviewWorkflowStatus, resolveAgentReview } from "./agent-review";
import { getTeacherReviewQueue, submitReview } from "./review";
import { getSessionUser } from "../auth/session";
import { appendUserRecord, resetDataSnapshot } from "../data/repositories";

test("resolveAgentReview maps high confidence results to auto applied workflow", async () => {
  const result = await resolveAgentReview(
    {
      userId: "student-demo",
      levelId: "level-3",
      workType: "challenge",
      imageUrl: "https://example.com/high.png"
    },
    createMockAgentReviewTransport("normal")
  );

  assert.equal(result.confidenceBand, "auto");
  assert.equal(result.reviewStatus, "completed");
  assert.equal(result.teacherConfirmed, true);
});

test("resolveAgentReview maps timeout to degraded fallback result", async () => {
  const result = await resolveAgentReview(
    {
      userId: "student-demo",
      levelId: "level-3",
      workType: "challenge",
      imageUrl: "https://example.com/timeout.png"
    },
    createMockAgentReviewTransport("timeout")
  );

  assert.equal(result.degraded, true);
  assert.equal(result.reviewStatus, "degraded");
  assert.equal(result.agentSource, "fallback");
});

test("resolveAgentReview maps medium confidence results to pending teacher review", async () => {
  const result = await resolveAgentReview(
    {
      userId: "student-demo",
      levelId: "level-3",
      workType: "challenge",
      imageUrl: "https://example.com/mid.png"
    },
    createMockAgentReviewTransport("mid_confidence")
  );

  assert.equal(result.confidenceBand, "review");
  assert.equal(result.reviewStatus, "pending_teacher_review");
  assert.equal(result.score, 78);
});

test("resolveAgentReview hides score for low confidence manual priority results", async () => {
  const result = await resolveAgentReview(
    {
      userId: "student-demo",
      levelId: "level-3",
      workType: "challenge",
      imageUrl: "https://example.com/low.png"
    },
    createMockAgentReviewTransport("low_confidence")
  );

  assert.equal(result.confidenceBand, "manual_priority");
  assert.equal(result.reviewStatus, "manual_priority");
  assert.equal(result.score, undefined);
});

test("submitReview persists review and teacher queue prioritizes manual items", async () => {
  resetDataSnapshot();
  appendUserRecord({
    id: "student-queue",
    username: "王同学",
    role: "student",
    classId: "class-2401",
    isGroupLeader: false,
    previewCompletionRate: 0.8
  });

  const originalScenario = process.env.AGENT_REVIEW_SCENARIO;
  process.env.AGENT_REVIEW_SCENARIO = "low_confidence";

  await submitReview({
    userId: "student-queue",
    levelId: "level-4",
    workType: "challenge",
    imageUrl: "https://example.com/queue.png"
  });

  process.env.AGENT_REVIEW_SCENARIO = originalScenario;

  const sessionUser = {
    id: "teacher-demo",
    role: "teacher" as const,
    classId: "class-2401"
  };
  const queue = getTeacherReviewQueue(sessionUser, "challenge");

  assert.equal(queue[0]?.studentName, "王同学");
  assert.equal(queue[0]?.reviewStatus, "manual_priority");
});

test("workflow helpers preserve confidence mapping contract", () => {
  assert.equal(getConfidenceBand(0.8), "auto");
  assert.equal(getConfidenceBand(0.5), "review");
  assert.equal(getConfidenceBand(0.49), "manual_priority");
  assert.equal(getReviewWorkflowStatus("review", false), "pending_teacher_review");
  assert.equal(getReviewWorkflowStatus("auto", true), "degraded");
  assert.equal(
    createDegradedReviewResult({ userId: "student-demo", levelId: "level-1", workType: "challenge", imageUrl: "a" }).statusMessage.length > 0,
    true
  );
});

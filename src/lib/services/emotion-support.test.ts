import test from "node:test";
import assert from "node:assert/strict";

import {
  createMockEmotionAnalysisTransport,
  resolveComfortByKeyword,
  resolveEmotionSupport,
  resolveGapCheck,
  shouldOpenGapCheck,
  shouldPlayReviewAnimation
} from "./emotion-support";

test("resolveComfortByKeyword returns immediate comfort message when anxious keyword is matched", () => {
  const result = resolveComfortByKeyword("我现在有点焦虑，越画越慌");

  assert.equal(result?.mode, "keyword");
  assert.equal(result?.detectedEmotion, "anxious");
  assert.equal(result?.shouldEscalate, true);
});

test("resolveEmotionSupport falls back to agent analysis when keyword is not matched", async () => {
  const result = await resolveEmotionSupport("我感觉自己快撑不住了", createMockEmotionAnalysisTransport());

  assert.equal(result.mode, "agent");
  assert.equal(result.detectedEmotion, "negative");
  assert.equal(result.shouldEscalate, true);
});

test("resolveGapCheck maps anxious option to breathing animation", () => {
  const result = resolveGapCheck("anxious");

  assert.equal(result.showBreathingAnimation, true);
  assert.equal(result.triggerTeacherAlert, false);
});

test("resolveGapCheck maps need_help option to teacher alert", () => {
  const result = resolveGapCheck("need_help");

  assert.equal(result.showBreathingAnimation, false);
  assert.equal(result.triggerTeacherAlert, true);
});

test("shouldOpenGapCheck only opens after level 3 is passed", () => {
  assert.equal(
    shouldOpenGapCheck([
      {
        userId: "student-demo",
        courseId: "mechanical-drawing-camp",
        levelId: "level-3",
        status: "passed",
        attemptCount: 2,
        score: 72
      }
    ]),
    true
  );

  assert.equal(
    shouldOpenGapCheck([
      {
        userId: "student-demo",
        courseId: "mechanical-drawing-camp",
        levelId: "level-2",
        status: "passed",
        attemptCount: 2,
        score: 72
      }
    ]),
    false
  );
});

test("shouldPlayReviewAnimation only triggers when score crosses 60 with gain above 5", () => {
  assert.equal(shouldPlayReviewAnimation(54, 61), true);
  assert.equal(shouldPlayReviewAnimation(54, 58), false);
  assert.equal(shouldPlayReviewAnimation(60, 70), false);
  assert.equal(shouldPlayReviewAnimation(57, 61), false);
});

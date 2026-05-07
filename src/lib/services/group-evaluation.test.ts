import test from "node:test";
import assert from "node:assert/strict";

import { appendUserRecord, resetDataSnapshot } from "../data/repositories";
import { getEvaluationWorkbenchSummary, getGroupLeaderDashboard, submitAnonymousEvaluation, submitGroupWorkToEvaluation } from "./group-evaluation";

test("group leader dashboard sorts group works by score and exposes selected evaluation work", () => {
  resetDataSnapshot();

  const dashboard = getGroupLeaderDashboard("leader-demo");

  assert.equal(dashboard.canManage, true);
  assert.equal(dashboard.candidateWorks[0]?.score, 84);
  assert.equal(dashboard.selectedEvaluationWork?.id, "work-1");
});

test("submitGroupWorkToEvaluation enforces one submitted work per group per activity", () => {
  resetDataSnapshot();

  assert.throws(
    () => submitGroupWorkToEvaluation({ id: "leader-demo", role: "group_leader", classId: "class-2401" }, "eval-1", "work-4"),
    /每个小组在同一互评活动中只能提交 1 个作品/
  );
});

test("submitAnonymousEvaluation enforces one score per student per work", () => {
  resetDataSnapshot();

  assert.throws(
    () =>
      submitAnonymousEvaluation({
        activityId: "eval-1",
        workId: "work-2",
        scorerId: "leader-demo",
        totalScore: 89,
        comment: "再次评价"
      }),
    /同一学生对同一作品只能评价一次/
  );
});

test("evaluation summary returns trimmed average when score count is at least three", () => {
  resetDataSnapshot();

  const summary = getEvaluationWorkbenchSummary("student-demo");
  const work2 = summary.scoreSummary.find((item) => item.workId === "work-2");

  assert.equal(work2?.scoreCount, 3);
  assert.equal(work2?.trimmedAverageScore, 88);
});

test("students can only see non-group submitted works in evaluation workbench", () => {
  resetDataSnapshot();
  appendUserRecord({
    id: "student-group-b",
    username: "赵同学",
    role: "student",
    classId: "class-2401",
    groupId: "group-b",
    isGroupLeader: false,
    previewCompletionRate: 0.8
  });

  const summary = getEvaluationWorkbenchSummary("student-group-b");

  assert.equal(summary.visibleWorks.some((work) => work.groupId === "group-b"), false);
  assert.equal(summary.visibleWorks.every((work) => work.submittedToEvaluation), true);
});

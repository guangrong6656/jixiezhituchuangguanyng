import test from "node:test";
import assert from "node:assert/strict";

import { resetDataSnapshot } from "../data/repositories";
import { createMentalIntervention, getMentalAlertSummary } from "./mental-health";

const teacherSession = {
  id: "teacher-demo",
  role: "teacher" as const,
  classId: "class-2401"
};

test.beforeEach(() => {
  resetDataSnapshot();
});

test("mental alert summary prioritizes high-risk students into focus list", () => {
  const summary = getMentalAlertSummary(teacherSession);

  assert.equal(summary.alerts.length > 0, true);
  assert.equal(summary.focusStudentIds.includes("leader-demo"), true);
  assert.equal(summary.alerts[0]?.maskedStudentName.includes("*"), true);
});

test("mental alert summary enforces teacher class isolation", () => {
  assert.throws(
    () =>
      getMentalAlertSummary({
        id: "teacher-demo",
        role: "teacher",
        classId: "class-9999"
      }),
    /禁止访问非本人班级心理数据/
  );
});

test("createMentalIntervention writes intervention record within class scope", () => {
  const record = createMentalIntervention(teacherSession, {
    userId: "student-demo",
    level: "high",
    action: "一对一跟进",
    note: "关注最近连续焦虑信号。"
  });

  assert.equal(record.classId, "class-2401");
  assert.equal(record.level, "high");
});

test("trend summary returns masked names and checkpoint sequence", () => {
  const summary = getMentalAlertSummary(teacherSession);
  const studentTrend = summary.trendSummary.find((item) => item.userId === "student-demo");

  assert.equal((studentTrend?.checkpoints.length ?? 0) >= 2, true);
  assert.equal(studentTrend?.maskedStudentName.includes("*"), true);
});

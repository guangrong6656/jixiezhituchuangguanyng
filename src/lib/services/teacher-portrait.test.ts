import test from "node:test";
import assert from "node:assert/strict";

import { getStudentPortraitByUserId, getStudentsByClassId, resetDataSnapshot } from "../data/repositories";
import { buildClassPortraitOverview, generateBatchTeacherPortrait, generatePortraitForTrigger, generateTeacherPortrait, getTeacherClassPortraitOverview, queryTeacherPortrait } from "./teacher-portrait";

type SessionUser = {
  id: string;
  role: "student" | "group_leader" | "teacher";
  classId: string;
};

const teacherSession: SessionUser = {
  id: "teacher-demo",
  role: "teacher",
  classId: "class-2401"
};

test.beforeEach(() => {
  resetDataSnapshot();
});

test("generateTeacherPortrait writes portrait with required core fields and trigger record", () => {
  const result = generateTeacherPortrait(teacherSession, {
    studentUserId: "student-demo",
    triggerType: "teacher_manual"
  });

  assert.equal(result.portrait.userId, "student-demo");
  assert.ok(result.portrait.core.subjectAbility.length > 0);
  assert.ok(result.portrait.core.craftsmanship.length > 0);
  assert.ok(result.portrait.core.mentalState.length > 0);
  assert.equal(result.triggerRecord.triggerType, "teacher_manual");
  assert.equal(result.triggerRecord.status, "succeeded");
});

test("queryTeacherPortrait returns latest portrait for student in teacher class", () => {
  generateTeacherPortrait(teacherSession, {
    studentUserId: "student-demo",
    triggerType: "level_completed",
    levelId: "level-3"
  });

  const result = queryTeacherPortrait(teacherSession, "student-demo");

  assert.equal(result.student.classId, teacherSession.classId);
  assert.equal(result.querySource, "teacher_query");
  assert.ok(result.portrait);
  assert.equal(result.portrait?.levelId, "level-3");
});

test("generateBatchTeacherPortrait only creates records within teacher class scope", () => {
  const classStudents = getStudentsByClassId("class-2401");
  const result = generateBatchTeacherPortrait(teacherSession, {
    classId: "class-2401",
    triggerType: "teacher_manual"
  });

  assert.equal(result.classId, "class-2401");
  assert.equal(result.requestedCount, classStudents.length);
  assert.equal(result.createdCount, classStudents.length);
  assert.equal(result.overview.classId, "class-2401");
  assert.equal(result.portraits.every((portrait) => classStudents.some((student) => student.id === portrait.userId)), true);
});

test("generateBatchTeacherPortrait respects explicit student scope filter", () => {
  const result = generateBatchTeacherPortrait(teacherSession, {
    classId: "class-2401",
    studentUserIds: ["student-demo", "leader-demo"],
    triggerType: "teacher_manual"
  });

  assert.equal(result.requestedCount, 2);
  assert.equal(result.createdCount, 2);
  assert.deepEqual(
    result.portraits.map((portrait) => portrait.userId).sort(),
    ["leader-demo", "student-demo"]
  );
});

test("generateTeacherPortrait rejects cross class access", () => {
  const outsiderTeacher: SessionUser = {
    id: "teacher-demo",
    role: "teacher",
    classId: "class-9999"
  };

  assert.throws(
    () =>
      generateTeacherPortrait(outsiderTeacher, {
        studentUserId: "student-demo",
        triggerType: "teacher_manual"
      }),
    /禁止访问非本人班级画像数据/
  );
});

test("generatePortraitForTrigger supports all four trigger types", () => {
  const triggerTypes = ["preview_completed", "level_completed", "homework_completed", "teacher_manual"] as const;

  triggerTypes.forEach((triggerType) => {
    const result = generatePortraitForTrigger(teacherSession, {
      studentUserId: "student-demo",
      triggerType,
      levelId: triggerType === "level_completed" ? "level-2" : undefined
    });

    assert.equal(result.triggerRecord.triggerType, triggerType);
  });
});

test("generatePortraitForTrigger writes failed trigger context when generation fails", () => {
  const result = generatePortraitForTrigger(teacherSession, {
    studentUserId: "student-demo",
    triggerType: "homework_completed",
    simulateFailure: true
  });
  const portraitResult = getStudentPortraitByUserId("student-demo");

  assert.equal(result.triggerRecord.status, "failed");
  assert.equal(result.triggerRecord.errorMessage, "画像生成写入失败");
  assert.equal(typeof result.triggerRecord.retryContext, "string");
  assert.notEqual(portraitResult.portrait?.id, result.portrait.id);
});

test("buildClassPortraitOverview returns class aggregates and focus student ids", () => {
  generateTeacherPortrait(teacherSession, {
    studentUserId: "leader-demo",
    triggerType: "teacher_manual"
  });

  const overview = buildClassPortraitOverview("class-2401");

  assert.equal(overview.classId, "class-2401");
  assert.equal(overview.studentCount, getStudentsByClassId("class-2401").length);
  assert.equal(Array.isArray(overview.focusStudentIds), true);
  assert.equal(overview.coverageRate > 0, true);
});

test("getTeacherClassPortraitOverview enforces teacher class scope", () => {
  const overview = getTeacherClassPortraitOverview(teacherSession, "class-2401");

  assert.equal(overview.classId, "class-2401");
  assert.throws(
    () =>
      getTeacherClassPortraitOverview(
        {
          id: "teacher-demo",
          role: "teacher",
          classId: "class-9999"
        },
        "class-2401"
      ),
    /禁止访问非本人班级画像数据/
  );
});

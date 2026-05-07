import test from "node:test";
import assert from "node:assert/strict";

import { getStudentsByClassId, resetDataSnapshot } from "../data/repositories";
import { generateBatchTeacherPortrait, generateTeacherPortrait, queryTeacherPortrait } from "./teacher-portrait";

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

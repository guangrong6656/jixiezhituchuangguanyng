import { NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";
import { generateBatchTeacherPortrait } from "@/lib/services/teacher-portrait";

export async function POST(request: NextRequest) {
  const sessionUser = getSessionUser(request);

  if (!sessionUser) {
    return NextResponse.json({ error: "未找到当前用户" }, { status: 401 });
  }

  const body = (await request.json()) as {
    classId?: string;
    studentUserIds?: string[];
    triggerType?: "preview_completed" | "level_completed" | "homework_completed" | "teacher_manual";
  };

  if (!body.classId || !body.triggerType) {
    return NextResponse.json({ error: "缺少 classId 或 triggerType" }, { status: 400 });
  }

  try {
    const result = generateBatchTeacherPortrait(sessionUser, {
      classId: body.classId,
      studentUserIds: body.studentUserIds,
      triggerType: body.triggerType
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "批量画像生成失败" }, { status: 403 });
  }
}

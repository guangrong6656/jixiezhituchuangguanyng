import { NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";
import { generateTeacherPortrait } from "@/lib/services/teacher-portrait";

export async function POST(request: NextRequest) {
  const sessionUser = getSessionUser(request);

  if (!sessionUser) {
    return NextResponse.json({ error: "未找到当前用户" }, { status: 401 });
  }

  const body = (await request.json()) as {
    studentUserId?: string;
    triggerType?: "preview_completed" | "level_completed" | "homework_completed" | "teacher_manual";
    levelId?: string;
  };

  if (!body.studentUserId || !body.triggerType) {
    return NextResponse.json({ error: "缺少 studentUserId 或 triggerType" }, { status: 400 });
  }

  try {
    const result = generateTeacherPortrait(sessionUser, {
      studentUserId: body.studentUserId,
      triggerType: body.triggerType,
      levelId: body.levelId
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "画像生成失败" }, { status: 403 });
  }
}

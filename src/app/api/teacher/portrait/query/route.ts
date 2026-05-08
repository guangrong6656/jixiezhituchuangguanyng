import { NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";
import { queryTeacherPortrait } from "@/lib/services/teacher-portrait";

export async function GET(request: NextRequest) {
  const sessionUser = getSessionUser(request);

  if (!sessionUser) {
    return NextResponse.json({ error: "未找到当前用户" }, { status: 401 });
  }

  const studentUserId = request.nextUrl.searchParams.get("studentUserId");

  if (!studentUserId) {
    return NextResponse.json({ error: "缺少 studentUserId" }, { status: 400 });
  }

  try {
    const result = queryTeacherPortrait(sessionUser, studentUserId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "画像查询失败" }, { status: 403 });
  }
}

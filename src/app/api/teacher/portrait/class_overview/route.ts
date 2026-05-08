import { NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";
import { getTeacherClassPortraitOverview } from "@/lib/services/teacher-portrait";

export async function GET(request: NextRequest) {
  const sessionUser = getSessionUser(request);

  if (!sessionUser) {
    return NextResponse.json({ error: "未找到当前用户" }, { status: 401 });
  }

  if (sessionUser.role !== "teacher") {
    return NextResponse.json({ error: "仅教师可访问班级画像概览" }, { status: 403 });
  }

  const requestedClassId = request.nextUrl.searchParams.get("classId");

  if (requestedClassId && requestedClassId !== sessionUser.classId) {
    return NextResponse.json({ error: "禁止访问非本人班级画像数据" }, { status: 403 });
  }

  return NextResponse.json(getTeacherClassPortraitOverview(sessionUser, requestedClassId ?? sessionUser.classId));
}

import { NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";
import { getStudentOwnPortrait } from "@/lib/services/profile";

export async function GET(request: NextRequest) {
  const sessionUser = getSessionUser(request);

  if (!sessionUser) {
    return NextResponse.json({ error: "未找到当前用户" }, { status: 401 });
  }

  const profile = getStudentOwnPortrait(sessionUser);

  if (!profile) {
    return NextResponse.json({ error: "当前角色无权访问学生本人画像接口" }, { status: 403 });
  }

  return NextResponse.json({
    user: profile.user,
    portrait: profile.portrait,
    triggerHistory: profile.triggerHistory,
    badgeReasonTemplates: profile.badgeReasonTemplates
  });
}

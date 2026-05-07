import { NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";
import { resolveEmotionSupport } from "@/lib/services/emotion-support";

export async function POST(request: NextRequest) {
  const sessionUser = getSessionUser(request);

  if (!sessionUser || sessionUser.role === "teacher") {
    return NextResponse.json({ error: "仅学生端可使用情绪支持入口" }, { status: 403 });
  }

  const body = (await request.json()) as { message?: string };

  if (!body.message) {
    return NextResponse.json({ error: "缺少 message" }, { status: 400 });
  }

  const result = await resolveEmotionSupport(body.message);
  return NextResponse.json(result);
}

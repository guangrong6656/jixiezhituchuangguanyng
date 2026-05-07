import { NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";
import { submitReview } from "@/lib/services/review";

export async function POST(request: NextRequest) {
  const sessionUser = getSessionUser(request);

  if (!sessionUser || sessionUser.role === "teacher") {
    return NextResponse.json({ error: "仅学生端可提交图纸批阅" }, { status: 403 });
  }

  const body = (await request.json()) as {
    levelId?: string;
    imageUrl?: string;
    workType?: "challenge" | "homework";
  };

  if (!body.imageUrl) {
    return NextResponse.json({ error: "缺少 imageUrl" }, { status: 400 });
  }

  const review = await submitReview({
    userId: sessionUser.id,
    levelId: body.levelId,
    imageUrl: body.imageUrl,
    workType: body.workType ?? "challenge"
  });

  return NextResponse.json(review, { status: 201 });
}

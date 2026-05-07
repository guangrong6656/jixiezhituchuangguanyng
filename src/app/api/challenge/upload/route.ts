import { NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";
import { createDrawingUploadRecord } from "@/lib/services/drawing-upload";

export async function POST(request: NextRequest) {
  const sessionUser = getSessionUser(request);

  if (!sessionUser || sessionUser.role === "teacher") {
    return NextResponse.json({ error: "仅学生端可上传闯关图纸" }, { status: 403 });
  }

  const body = (await request.json()) as {
    levelId?: string;
    fileName?: string;
    fileType?: string;
    fileSize?: number;
  };

  if (!body.levelId || !body.fileName || !body.fileType || typeof body.fileSize !== "number") {
    return NextResponse.json({ error: "缺少上传所需参数" }, { status: 400 });
  }

  try {
    const record = createDrawingUploadRecord({
      userId: sessionUser.id,
      levelId: body.levelId,
      file: {
        name: body.fileName,
        type: body.fileType,
        size: body.fileSize
      }
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "上传失败" }, { status: 400 });
  }
}

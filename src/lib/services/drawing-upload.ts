import { getDefaultDrawingMetrics, evaluateDrawingQuality } from "./drawing-precheck";
import { validateUploadMetadata } from "./platform-guard";
import { enhanceDrawingPreview } from "./drawing-enhancement";
import type { DrawingUploadRecord } from "../domain/types";

const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];
const maxUploadSize = 8 * 1024 * 1024;

export function validateDrawingUpload(file: { name: string; type: string; size: number }) {
  if (!allowedMimeTypes.includes(file.type)) {
    throw new Error("仅支持 JPG、PNG、WebP 格式的图纸上传");
  }

  validateUploadMetadata({
    fileName: file.name,
    mimeType: file.type,
    size: file.size,
    maxSize: maxUploadSize,
    allowedMimeTypes
  });
}

export function createDrawingUploadRecord(input: {
  userId: string;
  levelId: string;
  file: { name: string; type: string; size: number };
}): DrawingUploadRecord {
  validateDrawingUpload(input.file);

  const precheck = evaluateDrawingQuality(getDefaultDrawingMetrics());
  const enhancement = enhanceDrawingPreview(input.file.name);

  return {
    id: `upload-${input.userId}-${Date.now()}`,
    userId: input.userId,
    levelId: input.levelId,
    originalFileName: input.file.name,
    mimeType: input.file.type,
    fileSize: input.file.size,
    uploadedAt: new Date().toISOString(),
    precheck,
    enhancement
  };
}

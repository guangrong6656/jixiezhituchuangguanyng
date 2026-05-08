import type { DrawingEnhancementResult } from "../domain/types";

export function enhanceDrawingPreview(fileName: string): DrawingEnhancementResult {
  return {
    steps: ["deskew", "grayscale", "contrast", "subject_detect", "line_enhance"],
    processedUrl: `/mock/uploads/processed-${encodeURIComponent(fileName)}`,
    previewUrl: `/mock/uploads/preview-${encodeURIComponent(fileName)}`
  };
}

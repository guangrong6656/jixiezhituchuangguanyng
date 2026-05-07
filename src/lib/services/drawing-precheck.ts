import type { DrawingPrecheckResult, DrawingQualityMetrics } from "../domain/types";

const qualityThresholds = {
  blurScore: 0.45,
  tiltAngle: 8,
  subjectRatio: 0.35,
  brightnessMin: 0.3,
  brightnessMax: 0.85
};

export function evaluateDrawingQuality(metrics: DrawingQualityMetrics): DrawingPrecheckResult {
  const warnings = [] as DrawingPrecheckResult["warnings"];

  if (metrics.blurScore < qualityThresholds.blurScore) {
    warnings.push({
      code: "blur",
      severity: "warning",
      message: "图纸清晰度不足，建议重新拍摄更清晰的画面。"
    });
  }

  if (Math.abs(metrics.tiltAngle) > qualityThresholds.tiltAngle) {
    warnings.push({
      code: "tilt",
      severity: "warning",
      message: "图纸倾斜角度过大，建议扶正后重新上传。"
    });
  }

  if (metrics.subjectRatio < qualityThresholds.subjectRatio) {
    warnings.push({
      code: "subject_ratio",
      severity: "warning",
      message: "图纸主体占比偏低，建议调整取景让纸张占据更多画面。"
    });
  }

  if (metrics.brightness < qualityThresholds.brightnessMin || metrics.brightness > qualityThresholds.brightnessMax) {
    warnings.push({
      code: "brightness",
      severity: "warning",
      message: "图纸亮度异常，建议调整光线后再尝试上传。"
    });
  }

  return {
    accepted: warnings.length === 0,
    metrics,
    warnings
  };
}

export function getDefaultDrawingMetrics(): DrawingQualityMetrics {
  return {
    blurScore: 0.78,
    tiltAngle: 2,
    subjectRatio: 0.64,
    brightness: 0.58
  };
}

import type { SessionUser } from "../auth/session";

export const performanceBudgets = {
  firstScreenLoadMs: 1500,
  enhancementMs: 3000,
  aiReviewP95Ms: 20000
} as const;

export const supportedBrowsers = ["Chrome", "Firefox", "Safari", "Edge"] as const;
export const supportedNetworks = ["4G", "WiFi"] as const;

export function maskDisplayName(name: string) {
  if (name.length <= 1) {
    return `${name}*`;
  }

  return `${name[0]}*${name[name.length - 1]}`;
}

export function enforceTeacherClassIsolation(sessionUser: SessionUser, ownerClassId: string) {
  if (sessionUser.role !== "teacher" || sessionUser.classId !== ownerClassId) {
    throw new Error("禁止访问非本人班级数据");
  }
}

export function validateTextInput(value: string, fieldName: string, options?: { maxLength?: number }) {
  const trimmed = value.trim();

  if (!trimmed) {
    throw new Error(`${fieldName}不能为空`);
  }

  if (options?.maxLength && trimmed.length > options.maxLength) {
    throw new Error(`${fieldName}长度不能超过${options.maxLength}个字符`);
  }

  return trimmed;
}

export function validateRemoteAssetUrl(url: string, fieldName: string) {
  let parsed: URL;

  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`${fieldName}必须是有效的 HTTPS 地址`);
  }

  if (parsed.protocol !== "https:") {
    throw new Error(`${fieldName}必须是有效的 HTTPS 地址`);
  }

  return parsed.toString();
}

export function validateUploadMetadata(input: { fileName: string; mimeType: string; size: number; maxSize: number; allowedMimeTypes: string[] }) {
  const fileName = validateTextInput(input.fileName, "文件名", { maxLength: 120 });

  if (!input.allowedMimeTypes.includes(input.mimeType)) {
    throw new Error("文件类型不受支持");
  }

  if (input.size <= 0) {
    throw new Error("上传文件不能为空");
  }

  if (input.size > input.maxSize) {
    throw new Error(`上传文件大小不能超过 ${Math.round(input.maxSize / 1024 / 1024)}MB`);
  }

  return {
    fileName,
    mimeType: input.mimeType,
    size: input.size
  };
}

export function getPlatformComplianceSnapshot() {
  return {
    performanceBudgets,
    supportedBrowsers: [...supportedBrowsers],
    supportedNetworks: [...supportedNetworks],
    aiDisclosureLabel: "AI 生成内容",
    offlineModeLabel: "离线辅助模式"
  };
}

import test from "node:test";
import assert from "node:assert/strict";

import { getPlatformComplianceSnapshot, maskDisplayName, validateRemoteAssetUrl, validateTextInput, validateUploadMetadata } from "./platform-guard";

test("platform compliance snapshot exposes performance budgets, browser support and AI disclosure labels", () => {
  const snapshot = getPlatformComplianceSnapshot();

  assert.equal(snapshot.performanceBudgets.firstScreenLoadMs, 1500);
  assert.equal(snapshot.performanceBudgets.enhancementMs, 3000);
  assert.equal(snapshot.performanceBudgets.aiReviewP95Ms, 20000);
  assert.equal(snapshot.supportedBrowsers.includes("Chrome"), true);
  assert.equal(snapshot.aiDisclosureLabel, "AI 生成内容");
  assert.equal(snapshot.offlineModeLabel, "离线辅助模式");
});

test("maskDisplayName keeps minimum exposure format", () => {
  assert.equal(maskDisplayName("李同学"), "李*学");
  assert.equal(maskDisplayName("张"), "张*");
});

test("security validators reject invalid text, URL and upload metadata", () => {
  assert.equal(validateTextInput("  模型一  ", "模型名称", { maxLength: 10 }), "模型一");
  assert.throws(() => validateTextInput("   ", "模型名称"), /模型名称不能为空/);
  assert.equal(validateRemoteAssetUrl("https://example.com/a.glb", "模型地址"), "https://example.com/a.glb");
  assert.throws(() => validateRemoteAssetUrl("http://example.com/a.glb", "模型地址"), /模型地址必须是有效的 HTTPS 地址/);
  assert.equal(
    validateUploadMetadata({
      fileName: "demo.png",
      mimeType: "image/png",
      size: 1024,
      maxSize: 8 * 1024 * 1024,
      allowedMimeTypes: ["image/png"]
    }).fileName,
    "demo.png"
  );
  assert.throws(
    () =>
      validateUploadMetadata({
        fileName: "demo.exe",
        mimeType: "application/octet-stream",
        size: 1024,
        maxSize: 8 * 1024 * 1024,
        allowedMimeTypes: ["image/png"]
      }),
    /文件类型不受支持/
  );
});

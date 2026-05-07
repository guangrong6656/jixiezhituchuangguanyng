import test from "node:test";
import assert from "node:assert/strict";

import { createDrawingUploadRecord, validateDrawingUpload } from "./drawing-upload";

test("validateDrawingUpload accepts supported image types within size limit", () => {
  assert.doesNotThrow(() =>
    validateDrawingUpload({
      name: "drawing.png",
      type: "image/png",
      size: 1024
    })
  );
});

test("validateDrawingUpload rejects unsupported file types", () => {
  assert.throws(
    () =>
      validateDrawingUpload({
        name: "drawing.gif",
        type: "image/gif",
        size: 1024
      }),
    /仅支持 JPG、PNG、WebP 格式的图纸上传/
  );
});

test("validateDrawingUpload rejects files larger than 8MB", () => {
  assert.throws(
    () =>
      validateDrawingUpload({
        name: "drawing.jpg",
        type: "image/jpeg",
        size: 8 * 1024 * 1024 + 1
      }),
    /上传文件大小不能超过 8MB/
  );
});

test("createDrawingUploadRecord returns precheck and enhancement pipeline", () => {
  const record = createDrawingUploadRecord({
    userId: "student-demo",
    levelId: "level-2",
    file: {
      name: "drawing.webp",
      type: "image/webp",
      size: 2048
    }
  });

  assert.equal(record.userId, "student-demo");
  assert.equal(record.levelId, "level-2");
  assert.equal(record.precheck.accepted, true);
  assert.equal(record.enhancement.steps.includes("line_enhance"), true);
  assert.equal(record.originalFileName, "drawing.webp");
});

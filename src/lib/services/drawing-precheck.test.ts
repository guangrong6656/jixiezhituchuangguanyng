import test from "node:test";
import assert from "node:assert/strict";

import { evaluateDrawingQuality, getDefaultDrawingMetrics } from "./drawing-precheck";

test("returns accepted result when metrics stay within thresholds", () => {
  const result = evaluateDrawingQuality(getDefaultDrawingMetrics());

  assert.equal(result.accepted, true);
  assert.equal(result.warnings.length, 0);
});

test("flags blur warning when blur score is below threshold", () => {
  const result = evaluateDrawingQuality({
    ...getDefaultDrawingMetrics(),
    blurScore: 0.44
  });

  assert.equal(result.accepted, false);
  assert.equal(result.warnings[0]?.code, "blur");
});

test("flags tilt warning when absolute tilt angle exceeds threshold", () => {
  const result = evaluateDrawingQuality({
    ...getDefaultDrawingMetrics(),
    tiltAngle: 9
  });

  assert.equal(result.accepted, false);
  assert.equal(result.warnings[0]?.code, "tilt");
});

test("flags subject ratio warning when detected subject is too small", () => {
  const result = evaluateDrawingQuality({
    ...getDefaultDrawingMetrics(),
    subjectRatio: 0.34
  });

  assert.equal(result.accepted, false);
  assert.equal(result.warnings[0]?.code, "subject_ratio");
});

test("flags brightness warning when brightness is out of range", () => {
  const tooDark = evaluateDrawingQuality({
    ...getDefaultDrawingMetrics(),
    brightness: 0.29
  });

  const tooBright = evaluateDrawingQuality({
    ...getDefaultDrawingMetrics(),
    brightness: 0.86
  });

  assert.equal(tooDark.warnings[0]?.code, "brightness");
  assert.equal(tooBright.warnings[0]?.code, "brightness");
});

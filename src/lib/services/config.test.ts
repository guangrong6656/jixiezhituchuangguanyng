import test from "node:test";
import assert from "node:assert/strict";

import { fallbackConfig } from "../config/fallback-data";
import { resolveConfigValue } from "./config";

test("resolveConfigValue returns remote value when provided", () => {
  const remoteMessages = {
    default: "remote default",
    anxious: "remote anxious"
  };

  const result = resolveConfigValue("comfortMessages", remoteMessages);

  assert.equal(result.source, "remote");
  assert.deepEqual(result.value, remoteMessages);
});

test("resolveConfigValue falls back to bundled config when remote value is missing", () => {
  const result = resolveConfigValue("remedialExercises", null);

  assert.equal(result.source, "fallback");
  assert.deepEqual(result.value, fallbackConfig.remedialExercises);
});

test("resolveConfigValue preserves fallback order for degraded review results", () => {
  const result = resolveConfigValue("degradedReviewResults", undefined);

  assert.equal(result.source, "fallback");
  assert.equal(result.value[0]?.id, fallbackConfig.degradedReviewResults[0]?.id);
});

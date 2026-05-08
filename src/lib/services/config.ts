import { getFallbackConfig } from "../data/repositories";

import type { ConfigSource, FallbackConfigKey, FallbackConfigMap } from "../domain/types";

type ConfigResolution<K extends FallbackConfigKey> = {
  key: K;
  source: ConfigSource;
  value: FallbackConfigMap[K];
};

export function resolveConfigValue<K extends FallbackConfigKey>(
  key: K,
  remoteValue?: FallbackConfigMap[K] | null
): ConfigResolution<K> {
  if (remoteValue !== undefined && remoteValue !== null) {
    return {
      key,
      source: "remote",
      value: remoteValue
    };
  }

  return getFallbackConfig(key);
}

export function getComfortMessages() {
  return resolveConfigValue("comfortMessages");
}

export function getDegradedReviewResults() {
  return resolveConfigValue("degradedReviewResults");
}

export function getRemedialExercises() {
  return resolveConfigValue("remedialExercises");
}

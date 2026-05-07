import { getComfortMessages } from "./config";

import type { ProgressRecord } from "../domain/types";

export type EmotionSupportResolution = {
  mode: "keyword" | "agent";
  detectedEmotion: "default" | "anxious" | "frustrated" | "negative";
  message: string;
  shouldEscalate: boolean;
};

export type GapCheckOption = "calm" | "anxious" | "need_help";

export type GapCheckResolution = {
  option: GapCheckOption;
  showBreathingAnimation: boolean;
  triggerTeacherAlert: boolean;
  followupMessage: string;
};

type EmotionAnalysisTransport = {
  analyze: (input: string) => Promise<{ emotion: "negative" | "default"; message: string; shouldEscalate: boolean }>;
};

const immediateKeywordMatchers = [
  { pattern: /(焦虑|紧张|慌)/, emotion: "anxious" as const },
  { pattern: /(烦躁|生气|烦)/, emotion: "frustrated" as const },
  { pattern: /(不会|好难|难受|想放弃|做不出来)/, emotion: "default" as const }
];

export function resolveComfortByKeyword(input: string): EmotionSupportResolution | null {
  const comfortMessages = getComfortMessages().value;

  for (const matcher of immediateKeywordMatchers) {
    if (matcher.pattern.test(input)) {
      return {
        mode: "keyword",
        detectedEmotion: matcher.emotion,
        message: comfortMessages[matcher.emotion] ?? comfortMessages.default,
        shouldEscalate: matcher.emotion === "anxious"
      };
    }
  }

  return null;
}

export function createMockEmotionAnalysisTransport(): EmotionAnalysisTransport {
  return {
    async analyze(input: string) {
      if (/(撑不住|完蛋|不想学|我不行)/.test(input)) {
        return {
          emotion: "negative",
          message: "我注意到你现在有些低落。先停一下，把任务拆成一小步，我会陪你先解决最卡的一处。",
          shouldEscalate: true
        };
      }

      return {
        emotion: "default",
        message: "我会继续陪你分析这一步。你可以先描述最不确定的那条线或那个视图。",
        shouldEscalate: false
      };
    }
  };
}

export function createHttpEmotionAnalysisTransport(fetchImpl: typeof fetch = fetch): EmotionAnalysisTransport {
  const baseUrl = process.env.XIAOJIANG_AGENT_BASE_URL;
  const token = process.env.XIAOJIANG_AGENT_TOKEN;

  return {
    async analyze(input: string) {
      if (!baseUrl || !token) {
        throw new Error("Missing agent configuration");
      }

      const response = await fetchImpl(`${baseUrl}/v1/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          scene: "emotion_support",
          query_type: "mental",
          message: input
        })
      });

      if (!response.ok) {
        throw new Error(`Emotion analysis failed: ${response.status}`);
      }

      const payload = (await response.json()) as { emotion?: "negative" | "default"; message?: string; shouldEscalate?: boolean };

      return {
        emotion: payload.emotion ?? "default",
        message: payload.message ?? "我会继续陪你分析这一步。你可以先描述最不确定的那条线或那个视图。",
        shouldEscalate: payload.shouldEscalate ?? false
      };
    }
  };
}

export async function resolveEmotionSupport(
  input: string,
  transport: EmotionAnalysisTransport = process.env.XIAOJIANG_AGENT_BASE_URL && process.env.XIAOJIANG_AGENT_TOKEN
    ? createHttpEmotionAnalysisTransport()
    : createMockEmotionAnalysisTransport()
): Promise<EmotionSupportResolution> {
  const immediateResolution = resolveComfortByKeyword(input);

  if (immediateResolution) {
    return immediateResolution;
  }

  const analyzed = await transport.analyze(input);

  return {
    mode: "agent",
    detectedEmotion: analyzed.emotion,
    message: analyzed.message,
    shouldEscalate: analyzed.shouldEscalate
  };
}

export function shouldOpenGapCheck(progressRecords: ProgressRecord[]) {
  return progressRecords.some((record) => record.levelId === "level-3" && record.status === "passed");
}

export function resolveGapCheck(option: GapCheckOption): GapCheckResolution {
  if (option === "anxious") {
    return {
      option,
      showBreathingAnimation: true,
      triggerTeacherAlert: false,
      followupMessage: "先跟着节奏做两次深呼吸，再回到当前最有把握的一步。"
    };
  }

  if (option === "need_help") {
    return {
      option,
      showBreathingAnimation: false,
      triggerTeacherAlert: true,
      followupMessage: "我已经帮你标记需要帮助，老师会优先关注你。你可以先停在当前步骤等待进一步指导。"
    };
  }

  return {
    option,
    showBreathingAnimation: false,
    triggerTeacherAlert: false,
    followupMessage: "状态不错，继续保持当前节奏进入下一关。"
  };
}

export function shouldPlayReviewAnimation(beforeScore?: number, afterScore?: number) {
  if (typeof beforeScore !== "number" || typeof afterScore !== "number") {
    return false;
  }

  return beforeScore < 60 && afterScore >= 60 && afterScore - beforeScore > 5;
}

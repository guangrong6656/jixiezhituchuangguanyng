import { getDegradedReviewResults } from "./config";

import type {
  AgentReviewRequest,
  AgentReviewResponsePayload,
  ConfidenceBand,
  ReviewLogRecord,
  ReviewWorkflowStatus
} from "../domain/types";

export type AgentReviewScenario = "normal" | "timeout" | "mid_confidence" | "low_confidence";

type AgentCreateResponse = {
  taskId: string;
  payload?: AgentReviewResponsePayload;
};

type AgentRetrieveResponse = {
  payload: AgentReviewResponsePayload;
};

export type AgentReviewTransport = {
  createChat: (request: AgentReviewRequest) => Promise<AgentCreateResponse>;
  retrieveChat: (taskId: string) => Promise<AgentRetrieveResponse>;
  mode: "live" | "mock";
};

export function getConfidenceBand(confidenceLevel: number): ConfidenceBand {
  if (confidenceLevel >= 0.8) {
    return "auto";
  }

  if (confidenceLevel >= 0.5) {
    return "review";
  }

  return "manual_priority";
}

export function getReviewWorkflowStatus(confidenceBand: ConfidenceBand, degraded: boolean): ReviewWorkflowStatus {
  if (degraded) {
    return "degraded";
  }

  if (confidenceBand === "auto") {
    return "completed";
  }

  if (confidenceBand === "review") {
    return "pending_teacher_review";
  }

  return "manual_priority";
}

function buildMockPayload(scenario: AgentReviewScenario): AgentReviewResponsePayload {
  if (scenario === "mid_confidence") {
    return {
      score: 78,
      confidenceLevel: 0.74,
      findings: [
        {
          category: "projection",
          title: "投影对应偏移",
          detail: "两个视图间的边线对应出现偏移。"
        },
        {
          category: "line_style",
          title: "线型切换不稳定",
          detail: "可见轮廓与虚线边界混用。"
        }
      ],
      xaiRationales: ["对应边线的重合度不足，系统建议教师复核后再确认结论。"],
      statusMessage: "AI 已完成批阅，当前结果等待教师确认。"
    };
  }

  if (scenario === "low_confidence") {
    return {
      score: 61,
      confidenceLevel: 0.42,
      findings: [
        {
          category: "intersection",
          title: "交线判定不稳定",
          detail: "复杂交线区域识别不充分。"
        },
        {
          category: "proportion",
          title: "比例疑似失调",
          detail: "局部结构的长宽比和样例差异较大。"
        }
      ],
      xaiRationales: ["复杂结构区域的线条识别置信度较低，已提升为人工介入优先处理。"],
      statusMessage: "AI 已给出初步判断，但该结果需要教师优先介入确认。"
    };
  }

  return {
    score: 86,
    confidenceLevel: 0.88,
    findings: [
      {
        category: "projection",
        title: "投影结构基本正确",
        detail: "主要轮廓关系清晰，只有少量细节可继续优化。"
      }
    ],
    xaiRationales: ["主要投影边线与参考模板的匹配度高于自动生效阈值。"],
    statusMessage: "AI 批阅已自动生效，你可以继续下一步学习。"
  };
}

export function createMockAgentReviewTransport(scenario: AgentReviewScenario = "normal"): AgentReviewTransport {
  return {
    mode: "mock",
    async createChat() {
      if (scenario === "timeout") {
        throw new Error("Agent review timeout");
      }

      return {
        taskId: `mock-review-${scenario}`,
        payload: buildMockPayload(scenario)
      };
    },
    async retrieveChat(taskId: string) {
      return {
        payload: buildMockPayload(taskId.includes("low_confidence") ? "low_confidence" : taskId.includes("mid_confidence") ? "mid_confidence" : "normal")
      };
    }
  };
}

export function createHttpAgentReviewTransport(fetchImpl: typeof fetch = fetch): AgentReviewTransport {
  const baseUrl = process.env.XIAOJIANG_AGENT_BASE_URL;
  const token = process.env.XIAOJIANG_AGENT_TOKEN;

  return {
    mode: "live",
    async createChat(request: AgentReviewRequest) {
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
          scene: "drawing_review",
          query_type: "attempts",
          user_id: request.userId,
          level_id: request.levelId,
          work_type: request.workType,
          image_url: request.imageUrl
        })
      });

      if (!response.ok) {
        throw new Error(`Agent create failed: ${response.status}`);
      }

      return (await response.json()) as AgentCreateResponse;
    },
    async retrieveChat(taskId: string) {
      if (!baseUrl || !token) {
        throw new Error("Missing agent configuration");
      }

      const response = await fetchImpl(`${baseUrl}/v1/chat/retrieve?taskId=${encodeURIComponent(taskId)}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`Agent retrieve failed: ${response.status}`);
      }

      return (await response.json()) as AgentRetrieveResponse;
    }
  };
}

export function createDegradedReviewResult(input: AgentReviewRequest): Omit<ReviewLogRecord, "id" | "createdAt"> {
  const degradedResult = getDegradedReviewResults().value[0];

  return {
    userId: input.userId,
    levelId: input.levelId,
    imageUrl: input.imageUrl,
    score: undefined,
    errors: [degradedResult?.title ?? "离线辅助模式已启用"],
    teacherConfirmed: false,
    teacherModified: false,
    degraded: true,
    workType: input.workType,
    isPushedToShowcase: false,
    confidenceBand: "review",
    confidenceLevel: 0.5,
    reviewStatus: "degraded",
    findings: [
      {
        category: "projection",
        title: degradedResult?.title ?? "离线辅助模式已启用",
        detail: degradedResult?.message ?? "当前 AI 批阅响应较慢，请稍后再查看完整结果。"
      }
    ],
    xaiRationales: ["当前结果来自离线辅助模式预置提示，不代表最终 AI 结论。"],
    statusMessage: degradedResult?.message ?? "当前 AI 批阅响应较慢，请稍后再查看完整结果。",
    agentTaskId: undefined,
    agentSource: "fallback"
  };
}

export async function resolveAgentReview(
  input: AgentReviewRequest,
  transport: AgentReviewTransport = process.env.XIAOJIANG_AGENT_BASE_URL && process.env.XIAOJIANG_AGENT_TOKEN
    ? createHttpAgentReviewTransport()
    : createMockAgentReviewTransport((process.env.AGENT_REVIEW_SCENARIO as AgentReviewScenario | undefined) ?? "normal")
): Promise<Omit<ReviewLogRecord, "id" | "createdAt">> {
  try {
    const created = await transport.createChat(input);
    const payload = created.payload ?? (await transport.retrieveChat(created.taskId)).payload;
    const confidenceBand = getConfidenceBand(payload.confidenceLevel);

    return {
      userId: input.userId,
      levelId: input.levelId,
      imageUrl: input.imageUrl,
      score: confidenceBand === "manual_priority" ? undefined : payload.score,
      errors: payload.findings.map((finding) => finding.title),
      teacherConfirmed: confidenceBand === "auto",
      teacherModified: false,
      degraded: false,
      workType: input.workType,
      isPushedToShowcase: false,
      confidenceBand,
      confidenceLevel: payload.confidenceLevel,
      reviewStatus: getReviewWorkflowStatus(confidenceBand, false),
      findings: payload.findings,
      xaiRationales: payload.xaiRationales,
      statusMessage: payload.statusMessage,
      agentTaskId: created.taskId,
      agentSource: transport.mode
    };
  } catch {
    return createDegradedReviewResult(input);
  }
}

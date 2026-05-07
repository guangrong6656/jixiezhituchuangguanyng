"use client";

import { useState } from "react";

type AgentSupportDrawerProps = {
  open: boolean;
  onClose: () => void;
};

type DrawerMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export function AgentSupportDrawer({ open, onClose }: AgentSupportDrawerProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<DrawerMessage[]>([
    {
      id: "seed-assistant",
      role: "assistant",
      content: "你可以告诉我现在卡在哪一步，我会先判断是否需要即时安抚，再继续陪你拆小问题。"
    }
  ]);
  const [pending, setPending] = useState(false);

  if (!open) {
    return null;
  }

  async function handleSubmit() {
    if (!input.trim()) {
      return;
    }

    const userMessage: DrawerMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input.trim()
    };

    setMessages((current) => [...current, userMessage]);
    setPending(true);
    setInput("");

    try {
      const response = await fetch("/api/agent/support", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: userMessage.content })
      });
      const result = (await response.json()) as { message?: string; shouldEscalate?: boolean; error?: string };

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: result.error
            ? result.error
            : `${result.message ?? "我会继续陪你分析。"}${result.shouldEscalate ? " 如果你愿意，我也会提醒老师优先关注你。" : ""}`
        }
      ]);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/30 backdrop-blur-sm">
      <div className="absolute bottom-0 right-0 flex h-[80vh] w-full max-w-md flex-col rounded-t-3xl bg-white p-4 shadow-soft md:bottom-6 md:right-6 md:h-[70vh] md:rounded-3xl">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground">小匠陪练</h2>
            <p className="text-sm text-muted-foreground">文字入口已接通即时安抚和深度情绪分析分流。</p>
          </div>
          <button className="rounded-full bg-slate-100 px-3 py-1 text-sm text-foreground" onClick={onClose} type="button">
            关闭
          </button>
        </div>
        <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
          {messages.map((message) => (
            <div
              key={message.id}
              className={message.role === "assistant" ? "max-w-[90%] rounded-2xl bg-slate-100 px-4 py-3 text-sm leading-6 text-foreground" : "ml-auto max-w-[90%] rounded-2xl bg-primary px-4 py-3 text-sm leading-6 text-white"}
            >
              {message.content}
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-3 border-t border-border pt-3">
          <p className="text-xs text-muted-foreground">后续可扩展语音、图片输入和跨场景对话历史；当前先提供文字入口。</p>
          <textarea
            className="min-h-24 w-full rounded-2xl border border-border px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
            onChange={(event) => setInput(event.target.value)}
            placeholder="告诉我你现在卡在哪一步，或者直接描述情绪状态。"
            value={input}
          />
          <button
            className="w-full rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
            disabled={pending}
            onClick={handleSubmit}
            type="button"
          >
            {pending ? "分析中..." : "发送给小匠"}
          </button>
        </div>
      </div>
    </div>
  );
}

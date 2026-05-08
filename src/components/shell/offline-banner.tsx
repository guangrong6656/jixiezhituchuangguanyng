"use client";

import { WifiOff } from "lucide-react";

import { useAppShellStore } from "@/store/app-shell";

export function OfflineBanner() {
  const isOfflineMode = useAppShellStore((state) => state.isOfflineMode);

  if (!isOfflineMode) {
    return null;
  }

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <div className="mx-auto flex max-w-6xl items-start gap-3">
        <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          当前处于离线辅助模式，仅展示本地兜底内容与已缓存结果。涉及 AI 批阅、画像生成和教师联动的能力会在恢复联网后继续可用。
        </p>
      </div>
    </div>
  );
}

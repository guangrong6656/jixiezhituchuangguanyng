"use client";

import { useState } from "react";

type UploadResponse = {
  originalFileName: string;
  precheck: {
    accepted: boolean;
    warnings: Array<{
      code: string;
      message: string;
    }>;
  };
  enhancement: {
    steps: string[];
    previewUrl: string;
  };
};

export function DrawingUploadPanel({ disabled, levelId }: { disabled: boolean; levelId: string }) {
  const [status, setStatus] = useState<string>(disabled ? "当前关卡未解锁，暂不可上传图纸。" : "支持 JPG、PNG、WebP，单文件不超过 8MB。");
  const [result, setResult] = useState<UploadResponse | null>(null);

  return (
    <section className="rounded-3xl border border-border bg-white p-6 shadow-soft">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">图纸上传与预检</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">当前阶段已接入上传前校验、端侧增强步骤预览和质量预警提示，后续再替换为真实 OpenCV 与 OSS 链路。</p>
        </div>
        <label className={disabled ? "cursor-not-allowed rounded-full bg-slate-200 px-4 py-2 text-sm text-slate-500" : "cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-medium text-white"}>
          选择图纸
          <input
            className="hidden"
            disabled={disabled}
            onChange={async (event) => {
              const file = event.target.files?.[0];

              if (!file) {
                return;
              }

              setStatus("正在执行上传前预检...");

              const response = await fetch("/api/challenge/upload", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json"
                },
                body: JSON.stringify({
                  levelId,
                  fileName: file.name,
                  fileType: file.type,
                  fileSize: file.size
                })
              });

              const payload = (await response.json()) as UploadResponse | { error: string };

              if (!response.ok || "error" in payload) {
                setResult(null);
                setStatus("error" in payload ? payload.error : "上传失败");
                return;
              }

              setResult(payload);
              setStatus(payload.precheck.accepted ? "图纸质量良好，可继续后续批阅流程。" : "已完成预检，请先查看下方预警并按需重新拍摄。");
            }}
            type="file"
          />
        </label>
      </div>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">{status}</p>
      {result ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">预检结果</p>
            <p className="mt-2">文件：{result.originalFileName}</p>
            <p className="mt-2">状态：{result.precheck.accepted ? "通过" : "需调整后重试"}</p>
            <div className="mt-3 space-y-2">
              {result.precheck.warnings.length > 0 ? result.precheck.warnings.map((warning) => <p key={warning.code}>{warning.message}</p>) : <p>未发现明显质量问题。</p>}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">增强步骤</p>
            <p className="mt-2">预览地址：{result.enhancement.previewUrl}</p>
            <p className="mt-2">处理链：{result.enhancement.steps.join(" -> ")}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}

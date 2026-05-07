"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">系统异常</div>
          <h1 className="text-2xl font-semibold text-foreground">页面暂时无法打开</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            请稍后重试；如果问题持续存在，可先返回首页继续查看不依赖当前模块的内容。
          </p>
          {error.digest ? <p className="text-xs text-muted-foreground">错误标识：{error.digest}</p> : null}
          <div className="flex gap-3">
            <button className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white" onClick={() => reset()} type="button">
              重新加载
            </button>
            <a className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground" href="/home">
              返回首页
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}

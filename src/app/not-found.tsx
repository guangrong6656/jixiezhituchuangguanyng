import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">404</div>
      <h1 className="text-2xl font-semibold text-foreground">页面不存在</h1>
      <p className="text-sm leading-6 text-muted-foreground">你访问的页面尚未开放，或已经被移动到新的模块入口。</p>
      <Link className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white" href="/home">
        返回学生首页
      </Link>
    </div>
  );
}

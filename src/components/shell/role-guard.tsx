"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { AppRole } from "@/lib/auth/roles";
import { canAccessPath } from "@/lib/auth/roles";
import { useAppShellStore } from "@/store/app-shell";

export function RoleGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const role = useAppShellStore((state) => state.role);

  if (!canAccessPath(role as AppRole, pathname)) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
          无权限访问
        </div>
        <h1 className="text-2xl font-semibold text-foreground">当前角色无法访问该模块</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          教师模块仅允许教师角色访问。你可以切换角色，或返回学生端继续查看学习内容。
        </p>
        <Link className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white" href="/home">
          返回学生首页
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}

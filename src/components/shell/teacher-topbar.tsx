"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { RoleSwitcher } from "@/components/shell/role-switcher";
import { teacherNavItems } from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";

export function TeacherTopbar() {
  const pathname = usePathname();
  const currentItem = teacherNavItems.find((item) => item.href === pathname);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur lg:hidden">
      <div className="flex flex-col gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <Link className="text-lg font-semibold tracking-tight text-foreground" href="/teacher/dashboard">
              教师工作台
            </Link>
            <p className="text-xs text-muted-foreground">移动端提供精简导航与只读预览，完整操作建议在桌面端完成。</p>
          </div>
          <RoleSwitcher />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {teacherNavItems.map((item) => {
            const active = item.href === pathname;

            return (
              <Link
                key={item.href}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-sm transition",
                  active ? "border-primary bg-primary text-white" : "border-border bg-white text-muted-foreground"
                )}
                href={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          当前模块：{currentItem?.label ?? "教师模块"}。移动端仅保留浏览和轻量确认能力，批量管理、模型上传和复杂配置将在桌面端完善。
        </div>
      </div>
    </header>
  );
}

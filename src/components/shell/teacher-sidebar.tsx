"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { RoleSwitcher } from "@/components/shell/role-switcher";
import { teacherNavItems } from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";

export function TeacherSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden h-screen w-72 shrink-0 border-r border-border bg-slate-950 text-slate-100 lg:flex lg:flex-col">
      <div className="space-y-6 p-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Teacher Console</p>
          <h2 className="mt-2 text-xl font-semibold">机械制图闯关营</h2>
          <p className="mt-2 text-sm text-slate-400">桌面优先教师工作台壳子</p>
        </div>
        <RoleSwitcher />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-4 pb-6">
        {teacherNavItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition",
                active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
              href={item.href}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

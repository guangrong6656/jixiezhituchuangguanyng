import Link from "next/link";

import { RoleSwitcher } from "@/components/shell/role-switcher";

export function StudentHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="space-y-1">
          <Link className="text-lg font-semibold tracking-tight text-foreground" href="/home">
            机械制图闯关营
          </Link>
          <p className="text-xs text-muted-foreground">学生端移动优先平台壳子</p>
        </div>
        <RoleSwitcher />
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { studentTabs } from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";

export function StudentBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-xl grid-cols-5">
        {studentTabs.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              className={cn(
                "flex flex-col items-center gap-1 px-2 py-3 text-[11px] font-medium transition",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
              href={item.href}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

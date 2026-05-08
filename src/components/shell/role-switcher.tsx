"use client";

import { usePathname, useRouter } from "next/navigation";

import type { AppRole } from "@/lib/auth/roles";
import { useAppShellStore } from "@/store/app-shell";

const roleOptions: Array<{ label: string; value: AppRole; target: string }> = [
  { label: "学生", value: "student", target: "/home" },
  { label: "组长", value: "group_leader", target: "/profile" },
  { label: "教师", value: "teacher", target: "/teacher/dashboard" }
];

export function RoleSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const role = useAppShellStore((state) => state.role);
  const setRole = useAppShellStore((state) => state.setRole);

  return (
    <div className="flex items-center gap-2 rounded-full border border-border bg-white/80 p-1 shadow-soft backdrop-blur">
      {roleOptions.map((option) => {
        const active = role === option.value;

        return (
          <button
            key={option.value}
            className={active ? "rounded-full bg-primary px-3 py-1.5 text-sm font-medium text-white" : "rounded-full px-3 py-1.5 text-sm text-muted-foreground transition hover:text-foreground"}
            onClick={() => {
              setRole(option.value);

              if (!pathname.startsWith("/teacher") && option.value === "teacher") {
                router.push(option.target);
                return;
              }

              if (pathname.startsWith("/teacher") && option.value !== "teacher") {
                router.push(option.target);
              }
            }}
            type="button"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function SummaryCard({ title, value, hint, icon: Icon, tone = "default" }: { title: string; value: string; hint: string; icon: LucideIcon; tone?: "default" | "primary" | "danger" }) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border bg-card p-5 shadow-soft",
        tone === "primary" && "border-primary/20 bg-primary/[0.03]",
        tone === "danger" && "border-rose-200 bg-rose-50"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-3xl font-semibold tracking-tight text-foreground">{value}</p>
          <p className="text-sm text-muted-foreground">{hint}</p>
        </div>
        <div className="rounded-2xl bg-background p-3 text-primary shadow-sm">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

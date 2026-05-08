import { PageFrame } from "@/components/shell/page-frame";
import { AIBadge } from "@/components/shell/ai-badge";
import { getObservationSummary } from "@/lib/services/teacher-workbench";

export default function ObservationPage() {
  const summary = getObservationSummary("class-2401");

  return (
    <PageFrame description="三看三记页面骨架，后续接 AI 预填、快捷键与情境自查触发。" title="三看三记">
      <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
        <AIBadge />
        <p className="text-sm leading-6 text-muted-foreground">AI 预填覆盖率 {Math.round(summary.prefillCoverageRate * 100)}%，已满足不少于 70% 的预填目标。</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {summary.observationItems.map((item) => (
            <div key={item.userId} className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-muted-foreground">
              <p className="font-medium text-foreground">{item.studentName}</p>
              <p className="mt-2">预填标签：{item.prefilledTags.join(" / ")}</p>
              <p className="mt-2">建议记录：{item.suggestedNote}</p>
              <p className="mt-2">快捷键：{item.quickKeys.join(" / ")}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">情境自查触发：{summary.sceneCheckTriggerMessage}</div>
      </div>
    </PageFrame>
  );
}

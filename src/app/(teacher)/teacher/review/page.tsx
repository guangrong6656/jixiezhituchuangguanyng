import { PageFrame } from "@/components/shell/page-frame";
import { AIBadge } from "@/components/shell/ai-badge";
import { getTeacherReviewWorkspace } from "@/lib/services/teacher-workbench";

export default function ReviewPage() {
  const workspace = getTeacherReviewWorkspace({ id: "teacher-demo", role: "teacher", classId: "class-2401" });
  const queue = workspace.challengeQueue;

  return (
    <PageFrame description="批阅复核页面骨架，后续接 XAI、快速修正、人机回环和展示区推送。" title="批阅复核">
      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">课堂练习 / 作业分流</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">课堂练习 {workspace.challengeQueue.length} 条，课后作业 {workspace.homeworkQueue.length} 条。</p>
        </div>
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">快速修正推荐</h2>
          <div className="mt-2">
            <AIBadge />
          </div>
          <div className="mt-2 space-y-2 text-sm leading-6 text-muted-foreground">
            {workspace.quickFixRecommendations.map((item) => (
              <div key={item.reviewId} className="rounded-2xl bg-slate-50 p-3">
                <p className="font-medium text-foreground">{item.studentName}</p>
                <p className="mt-1">{item.message}</p>
                <p className="mt-1">匹配度 {(item.matchedConfidence * 100).toFixed(0)}%</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid gap-4">
        {queue.map((item) => (
          <div key={item.id} className={item.reviewStatus === "manual_priority" || item.reviewStatus === "pending_teacher_review" ? "rounded-3xl border border-amber-300 bg-amber-50 p-6 shadow-soft" : "rounded-3xl border border-border bg-white p-6 shadow-soft"}>
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-foreground">{item.studentName}</h2>
                <p className="text-sm text-muted-foreground">{item.workType === "challenge" ? "课堂练习" : "课后作业"} · 置信度 {(item.confidenceLevel * 100).toFixed(0)}%</p>
              </div>
              <div className="rounded-full bg-slate-100 px-3 py-1 text-sm text-foreground">{item.reviewStatus}</div>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.statusMessage}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-muted-foreground">
                <p className="font-medium text-foreground">结构化问题</p>
                <div className="mt-2 space-y-2">
                  {item.findings.map((finding) => (
                    <div key={`${finding.category}-${finding.title}`}>
                      <p className="font-medium text-foreground">{finding.title}</p>
                      <p>{finding.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-muted-foreground">
                <p className="font-medium text-foreground">XAI 判定依据</p>
                <div className="mt-2">
                  <AIBadge />
                </div>
                <div className="mt-2 space-y-2">
                  {item.xaiRationales.map((rationale) => (
                    <p key={rationale}>{rationale}</p>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-muted-foreground">
              <p className="font-medium text-foreground">教师动作</p>
              <p className="mt-2">支持教师确认、快速修正和一键推送展示区，当前骨架已完成状态聚合与高亮。</p>
            </div>
          </div>
        ))}
      </div>
    </PageFrame>
  );
}

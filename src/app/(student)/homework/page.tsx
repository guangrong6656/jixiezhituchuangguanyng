import { PageFrame } from "@/components/shell/page-frame";
import { getStudentHomeworkSummary } from "@/lib/services/student-homework";

export default function HomeworkPage() {
  const summary = getStudentHomeworkSummary("student-demo");
  const latestReview = summary.reviewSummary.latestReview;
  const displayScore = summary.reviewSummary.canRevealScore ? latestReview?.score ?? "待批阅" : "待教师确认";

  return (
    <PageFrame description="课后作业、批阅详情、错题回顾和补救练习会在这里形成巩固闭环。" title="作业模块">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">最近一次批阅</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">得分：{displayScore}</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">错题数：{summary.wrongQuestionCount}</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">状态：{latestReview?.statusMessage ?? "等待提交图纸后生成批阅结果"}</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">成长反馈：{summary.growthHighlight}</p>
          {latestReview?.degraded ? <p className="mt-3 rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-900">当前结果来自离线辅助模式预置提示，稍后可再次查看完整 AI 批阅。</p> : null}
          <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
            <div className="rounded-2xl bg-slate-50 p-3">
              <p className="font-medium text-foreground">结构化问题</p>
              <div className="mt-2 space-y-2">
                {latestReview?.findings.map((finding) => (
                  <div key={`${finding.category}-${finding.title}`}>
                    <p className="font-medium text-foreground">{finding.title}</p>
                    <p>{finding.detail}</p>
                  </div>
                )) ?? <p>暂无批阅结果</p>}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3">
              <p className="font-medium text-foreground">XAI 判定依据</p>
              <div className="mt-2 space-y-2">
                {latestReview?.xaiRationales.map((item) => <p key={item}>{item}</p>) ?? <p>提交图纸后会展示对应依据。</p>}
              </div>
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">补救练习</h2>
          <div className="mt-3 space-y-3 text-sm leading-6 text-muted-foreground">
            {summary.remedialExercises.map((exercise) => (
              <div key={exercise.id} className="rounded-2xl bg-slate-50 p-3">
                <p className="font-medium text-foreground">{exercise.title}</p>
                <p className="mt-1">{exercise.prompt}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageFrame>
  );
}

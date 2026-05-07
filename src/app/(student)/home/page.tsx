import { Eye, GalleryVerticalEnd, Megaphone } from "lucide-react";

import { AIBadge } from "@/components/shell/ai-badge";
import { PageFrame } from "@/components/shell/page-frame";
import { SummaryCard } from "@/components/shell/summary-card";
import { getStudentHomeSummary } from "@/lib/services/student-home";

export default function HomePage() {
  const summary = getStudentHomeSummary("student-demo");

  return (
    <PageFrame description="优秀作品轮播、互评入口和系统通知会从这里汇总，作为学生学习闭环的起点。" title="学生首页">
      <div className="flex flex-wrap items-center gap-3">
        <AIBadge />
        <span className="rounded-full border border-border bg-white px-3 py-1 text-xs text-muted-foreground">欢迎回来，{summary.user?.username ?? "同学"}</span>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard hint="支持优秀作品轮播与标签筛选" icon={GalleryVerticalEnd} title="展示区" value={`${summary.showcaseCount} 份作品`} />
        <SummaryCard hint={`当前可匿名评价 ${summary.evaluationVisibleWorkCount} 份非本组作品`} icon={Eye} title="互评活动" value={summary.activeEvaluationTitle} tone="primary" />
        <SummaryCard hint="系统通知、课程提醒与课堂公告" icon={Megaphone} title="通知" value={`${summary.notificationCount} 条未读`} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">展示区轮播</h2>
          <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
            {summary.showcaseWorks.map((work) => (
              <div key={work.id} className="rounded-2xl bg-slate-50 p-3">
                <p className="font-medium text-foreground">{work.title}</p>
                <p className="mt-1">标签：{work.teacherRecommendedTag ?? summary.teacherRecommendedTag}</p>
                <p className="mt-1">当前得分：{work.score ?? "待统计"}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">组长入口</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {summary.leaderDashboard.canManage
              ? `当前可管理 ${summary.leaderDashboard.candidateWorks.length} 份组内作品，已提交 ${summary.leaderDashboard.progress.submittedCount} 份参赛稿。`
              : "当前身份不是组长，展示区推荐和参赛提交入口会在组长账号下开放。"}
          </p>
          {summary.leaderDashboard.canManage ? (
            <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
              {summary.leaderDashboard.candidateWorks.map((work) => (
                <div key={work.id} className="rounded-2xl bg-slate-50 p-3">
                  <p className="font-medium text-foreground">{work.title}</p>
                  <p className="mt-1">关卡：{work.levelId ?? "未关联"}，得分：{work.score ?? "待批阅"}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-foreground">最新提醒</h2>
        <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
          {summary.notifications.map((notification) => (
            <p key={notification}>{notification}</p>
          ))}
        </div>
      </div>
    </PageFrame>
  );
}

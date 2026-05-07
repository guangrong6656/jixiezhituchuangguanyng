import { Activity, AlertTriangle, LayoutPanelTop, Users } from "lucide-react";

import { PageFrame } from "@/components/shell/page-frame";
import { SummaryCard } from "@/components/shell/summary-card";
import { getTeacherDashboardSummary } from "@/lib/services/teacher-dashboard";

export default function TeacherDashboardPage() {
  const dashboard = getTeacherDashboardSummary("class-2401");

  return (
    <PageFrame className="py-8" description="教师端桌面宽屏壳子已经建立，后续会在这里接入大屏卡片、情绪分布、预警轮播与数字孪生沙盘。" title="数据大屏">
      <div className="grid gap-4 xl:grid-cols-4">
        <SummaryCard hint="课堂实时进度与通关趋势" icon={Activity} title="实时进度" value={`${dashboard.progressMetrics.passedLevels}/${dashboard.progressMetrics.inProgressLevels}`} tone="primary" />
        <SummaryCard hint="重点关注学生滚动预警" icon={AlertTriangle} title="预警名单" value={`${dashboard.alertCarousel.length} 条`} tone="danger" />
        <SummaryCard hint="按班级聚合的参与与专注度" icon={Users} title="在场学生" value={`${dashboard.studentCount} 人`} />
        <SummaryCard hint="演示模式与课堂模式切换入口" icon={LayoutPanelTop} title="显示模式" value={dashboard.displayMode} />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft xl:col-span-2">
          <p className="text-sm leading-6 text-muted-foreground">
            当前已接入班级画像概览与课堂数据聚合。覆盖率 {Math.round(dashboard.overview.coverageRate * 100)}%，待复核记录 {dashboard.activeReviewCount} 条。
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {dashboard.emotionDistribution.map((item) => (
              <div key={item.label} className="rounded-2xl bg-slate-50 p-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">{item.label}</p>
                <p className="mt-1">{item.count} 人</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">预警轮播</h2>
          <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
            {dashboard.alertCarousel.map((item) => (
              <div key={`${item.studentName}-${item.message}`} className="rounded-2xl bg-rose-50 p-3 text-rose-900">
                <p className="font-medium">{item.studentName}</p>
                <p className="mt-1">{item.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageFrame>
  );
}

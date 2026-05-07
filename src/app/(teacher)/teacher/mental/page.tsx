import { PageFrame } from "@/components/shell/page-frame";
import { getMentalAlertSummary } from "@/lib/services/mental-health";

export default function MentalPage() {
  const summary = getMentalAlertSummary({ id: "teacher-demo", role: "teacher", classId: "class-2401" });

  return (
    <PageFrame description="心理预警页面骨架，后续接四级干预、洞察报告与纵向成长视图。" title="心理预警">
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft xl:col-span-2">
          <h2 className="text-lg font-semibold text-foreground">预警名单</h2>
          <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
            {summary.alerts.map((item) => (
              <div key={item.userId} className="rounded-2xl bg-slate-50 p-4">
                <p className="font-medium text-foreground">{item.maskedStudentName}</p>
                <p className="mt-1">预警等级：{item.alertLevel}</p>
                <p className="mt-1">风险得分：{item.alertScore}</p>
                <p className="mt-1">最近状态：{item.latestEmotionStatus}</p>
                <p className="mt-2">洞察摘要：{item.growthInsight}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">重点关注</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">当前重点关注 {summary.focusStudentIds.length} 人，姓名已按最小暴露原则脱敏。</p>
          <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
            {summary.alerts
              .filter((item) => summary.focusStudentIds.includes(item.userId))
              .map((item) => (
                <div key={`${item.userId}-focus`} className="rounded-2xl bg-rose-50 p-3 text-rose-900">
                  <p className="font-medium">{item.maskedStudentName}</p>
                  <p className="mt-1">干预记录 {item.interventionHistory.length} 条</p>
                </div>
              ))}
          </div>
        </div>
      </div>
      <div className="mt-4 rounded-3xl border border-border bg-white p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-foreground">纵向成长视图</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {summary.trendSummary.map((item) => (
            <div key={`${item.userId}-trend`} className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-muted-foreground">
              <p className="font-medium text-foreground">{item.maskedStudentName}</p>
              <p className="mt-2">监测点：{item.checkpoints.map((checkpoint) => checkpoint.checkPoint).join(" / ")}</p>
              <p className="mt-2">洞察：{item.insight}</p>
            </div>
          ))}
        </div>
      </div>
    </PageFrame>
  );
}

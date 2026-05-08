import { PageFrame } from "@/components/shell/page-frame";
import { getCourseConfigSummary } from "@/lib/services/teacher-admin";

export default function CourseConfigPage() {
  const summary = getCourseConfigSummary({ id: "teacher-demo", role: "teacher", classId: "class-2401" });

  return (
    <PageFrame description="支持关卡模板保存、版本切换和动态及格线配置。" title="课程配置">
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft xl:col-span-2">
          <h2 className="text-lg font-semibold text-foreground">已启用模板</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {summary.activeConfigs.map((config) => (
              <div key={config.id} className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-muted-foreground">
                <p className="font-medium text-foreground">{config.levelId} · {config.version}</p>
                <p className="mt-1">动态及格线：{config.passingScore}</p>
                <p className="mt-1">限时：{config.timeLimit ?? "未设置"} 分钟</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">版本切换</h2>
          <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
            {summary.versionOptions.map((version) => (
              <div key={version} className="rounded-2xl bg-slate-50 p-3">
                {version}
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageFrame>
  );
}

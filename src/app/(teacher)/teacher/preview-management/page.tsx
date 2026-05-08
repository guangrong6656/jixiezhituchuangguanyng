import { PageFrame } from "@/components/shell/page-frame";
import { getPreviewManagementSummary } from "@/lib/services/teacher-admin";

export default function PreviewManagementPage() {
  const summary = getPreviewManagementSummary({ id: "teacher-demo", role: "teacher", classId: "class-2401" });

  return (
    <PageFrame description="支持预习视频、题目题库、AI 出题草稿和错题讲解配置。" title="预习管理">
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">预习视频</h2>
          <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
            {summary.videos.map((video) => (
              <div key={video.id} className="rounded-2xl bg-slate-50 p-4">
                <p className="font-medium text-foreground">{video.title}</p>
                <p className="mt-1">时长：{video.duration} 秒</p>
                <p className="mt-1">排序：{video.order}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">题目与 AI 草稿</h2>
          <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
            {summary.questions.map((question) => (
              <div key={question.id} className="rounded-2xl bg-slate-50 p-4">
                <p className="font-medium text-foreground">{question.question}</p>
                <p className="mt-1">选项数：{question.options.length}</p>
                <p className="mt-1">来源：{question.aiGenerated ? "AI 草稿" : "教师配置"}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageFrame>
  );
}

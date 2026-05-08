import { PageFrame } from "@/components/shell/page-frame";
import { getStudentPreviewSummary } from "@/lib/services/student-preview";

export default function PreviewPage() {
  const preview = getStudentPreviewSummary("student-demo");

  return (
    <PageFrame description="预习模块预留微课、预习题、心理自查与 AI 导学问答入口。" title="预习模块">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">微课与导学</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">当前微课：{preview.videoTitle}</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">预习题数量：{preview.questionCount} 题</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{preview.aiGuidePrompt}</p>
        </div>
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">心理自查</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">当前状态：{preview.previewMentalState?.emotionStatus ?? "未开始自查"}</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">安抚提示：{preview.comfortTip}</p>
          <div className="mt-4 grid gap-3 text-sm leading-6 text-muted-foreground">
            <div className="rounded-2xl bg-slate-50 p-3">
              <p className="font-medium text-foreground">情境自查固定选项</p>
              <p className="mt-1">{preview.sceneCheckOptions.join(" / ")}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3">
              <p className="font-medium text-foreground">焦虑时引导</p>
              <p className="mt-1">{preview.anxiousSupport.followupMessage}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3">
              <p className="font-medium text-foreground">求助时提示</p>
              <p className="mt-1">{preview.helpSupport.followupMessage}</p>
            </div>
          </div>
        </div>
      </div>
    </PageFrame>
  );
}

import { PageFrame } from "@/components/shell/page-frame";
import { AIBadge } from "@/components/shell/ai-badge";

export default function PreLessonAnalysisPage() {
  return (
    <PageFrame description="课前反馈页面骨架，后续接预习完成率、错题分布与 AI 教学建议。" title="课前反馈">
      <div className="rounded-3xl border border-border bg-white p-6 shadow-soft text-sm leading-6 text-muted-foreground">
        <AIBadge />
        <p className="mt-3">当前页面中的教学建议、趋势分析和错题聚类结果都需要明确标注为 AI 生成内容。</p>
        <p className="mt-2">兼容目标：Chrome、Firefox、Safari、Edge；网络环境：4G 与 WiFi。</p>
      </div>
    </PageFrame>
  );
}

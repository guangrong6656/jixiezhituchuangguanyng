import { DrawingUploadPanel } from "@/components/challenge/drawing-upload-panel";
import { ReflectionStatus } from "@/components/challenge/reflection-status";
import { PageFrame } from "@/components/shell/page-frame";
import { getChallengeOverview } from "@/lib/services/challenge";

export default function ChallengePage() {
  const levels = getChallengeOverview("student-demo");
  const activeLevel = levels.find((level) => level.status !== "locked") ?? levels[0];

  return (
    <PageFrame description="闯关地图、3D 观察、上传批阅和复盘动画会在此串联成单关工作流。" title="闯关地图">
      <ReflectionStatus userId="student-demo" />
      {activeLevel ? <DrawingUploadPanel disabled={activeLevel.status === "locked"} levelId={activeLevel.levelId} /> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {levels.map((level, index) => (
          <article
            key={level.levelId}
            className={level.status === "locked" ? "rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-5 opacity-70 shadow-soft" : "rounded-3xl border border-border bg-white p-5 shadow-soft"}
          >
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Level {index + 1}</p>
            <h2 className="mt-3 text-lg font-semibold text-foreground">{level.levelLabel}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">状态：{level.status}，已尝试 {level.attemptCount} 次，当前得分 {level.score ?? "待批阅"}。</p>
            {level.remedialExercise ? <p className="mt-3 text-sm text-muted-foreground">补救练习：{level.remedialExercise.title}</p> : null}
            {level.degradedHint ? <p className="mt-2 rounded-2xl bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">{level.degradedHint.message}</p> : null}
          </article>
        ))}
      </div>
    </PageFrame>
  );
}

import { getChallengeReflectionState } from "@/lib/services/challenge-reflection";

export function ReflectionStatus({ userId }: { userId: string }) {
  const reflection = getChallengeReflectionState(userId);

  return (
    <div className="mb-4 grid gap-4 md:grid-cols-2">
      <div className="rounded-3xl border border-border bg-white p-5 shadow-soft">
        <h2 className="text-lg font-semibold text-foreground">间隙自查</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {reflection.shouldOpenGapCheck ? "已满足第 3 关完成条件，系统会自动弹出固定选项。" : "完成第 3 关后，这里会自动弹出间隙自查。"}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">固定选项：{reflection.gapCheckOptions.map((item) => item.label).join(" / ")}</p>
        <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
          <div className="rounded-2xl bg-slate-50 p-3">
            <p className="font-medium text-foreground">有点焦虑</p>
            <p>{reflection.anxiousResolution.followupMessage}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3">
            <p className="font-medium text-foreground">需要帮忙</p>
            <p>{reflection.helpResolution.followupMessage}</p>
          </div>
        </div>
      </div>
      <div className="rounded-3xl border border-border bg-white p-5 shadow-soft">
        <h2 className="text-lg font-semibold text-foreground">复盘微动画</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{reflection.reviewAnimationMessage}</p>
        <p className="mt-3 text-sm text-muted-foreground">触发条件：修正前低于 60，修正后不低于 60，且提升超过 5 分。</p>
        <div className={reflection.reviewAnimationReady ? "mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800" : "mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-muted-foreground"}>
          {reflection.reviewAnimationReady ? "本次已满足复盘微动画触发条件。" : "当前还未满足复盘微动画触发条件。"}
        </div>
      </div>
    </div>
  );
}

import { PageFrame } from "@/components/shell/page-frame";
import { getMyPortraitProfile } from "@/lib/services/profile";

export default function ProfilePage() {
  const profile = getMyPortraitProfile("student-demo");

  return (
    <PageFrame description="能力图谱、勋章墙、成长曲线、我的小组和互评记录都从这里汇总。" title="我的成长">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">三维画像</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">当前页面已接入学生本人画像读取骨架，后续会替换为 `GET /api/portrait/me` 并增加权限校验与趋势图。</p>
          {profile.portrait ? (
            <div className="mt-4 space-y-4 text-sm leading-6 text-muted-foreground">
              <div>
                <p className="font-medium text-foreground">学科能力</p>
                <p>{profile.portrait.core.subjectAbility}</p>
              </div>
              <div>
                <p className="font-medium text-foreground">工匠素养</p>
                <p>{profile.portrait.core.craftsmanship}</p>
              </div>
              <div>
                <p className="font-medium text-foreground">心理状态</p>
                <p>{profile.portrait.core.mentalState}</p>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm leading-6 text-muted-foreground">当前还没有可展示的画像结果。</p>
          )}
        </div>
        <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">勋章与互评</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">当前已接入勋章墙、组长入口摘要和互评记录骨架。</p>
          <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">示例勋章理由模板</p>
            <p className="mt-2">坚持修正者：{profile.badgeReasonTemplates.persistence}</p>
          </div>
          {profile.leaderDashboard.canManage ? (
            <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">组长管理摘要</p>
              <p className="mt-2">组内候选作品：{profile.leaderDashboard.candidateWorks.length} 份</p>
              <p className="mt-1">展示区推荐：{profile.leaderDashboard.showcaseRecommendations.length} 份</p>
              <p className="mt-1">互评提交进度：{Math.round(profile.leaderDashboard.progress.completionRate * 100)}%</p>
            </div>
          ) : null}
          <div className="mt-4 space-y-3 text-sm text-muted-foreground">
            {profile.badges.map((badge) => (
              <div key={badge.id} className="rounded-2xl border border-border p-3">
                <p className="font-medium text-foreground">{badge.title}</p>
                <p className="mt-1">{badge.reason}</p>
              </div>
            ))}
            <p>已参与互评 {profile.evaluationScores.length} 次</p>
            {profile.evaluationScores.map((score) => (
              <div key={score.id} className="rounded-2xl border border-border p-3">
                <p className="font-medium text-foreground">匿名互评记录</p>
                <p className="mt-1">作品：{score.workId}</p>
                <p className="mt-1">评分：{score.totalScore}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageFrame>
  );
}

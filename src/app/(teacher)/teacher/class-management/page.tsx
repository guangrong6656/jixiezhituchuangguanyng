import { PageFrame } from "@/components/shell/page-frame";
import { getClassManagementSummary } from "@/lib/services/teacher-admin";

export default function ClassManagementPage() {
  const summary = getClassManagementSummary({ id: "teacher-demo", role: "teacher", classId: "class-2401" });

  return (
    <PageFrame description="支持学生导入记录、分组管理、组长设置和班级数据导出前的核对。" title="班级管理">
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft xl:col-span-2">
          <h2 className="text-lg font-semibold text-foreground">导入记录</h2>
          <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
            {summary.importHistory.map((item) => (
              <div key={item.id} className="rounded-2xl bg-slate-50 p-4">
                <p className="font-medium text-foreground">{item.studentNo} · {item.username}</p>
                <p className="mt-1">状态：{item.status}</p>
                <p className="mt-1">默认密码：{item.password}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-foreground">班级概览</h2>
          <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
            <p>学生数：{summary.students.length}</p>
            <p>分组数：{summary.groups.length}</p>
            <p>可导出字段：学号、姓名、分组、组长身份</p>
          </div>
        </div>
      </div>
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-foreground">分组与组长</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {summary.groups.map((group) => (
            <div key={group.id} className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-muted-foreground">
              <p className="font-medium text-foreground">{group.groupName}</p>
              <p className="mt-1">成员数：{group.memberIds.length}</p>
              <p className="mt-1">组长：{group.leaderId ?? "待设置"}</p>
            </div>
          ))}
        </div>
      </div>
    </PageFrame>
  );
}

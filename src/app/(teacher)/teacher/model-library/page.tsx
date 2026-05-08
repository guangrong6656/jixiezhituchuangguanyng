import { PageFrame } from "@/components/shell/page-frame";
import { getModelLibrarySummary } from "@/lib/services/teacher-admin";

export default function ModelLibraryPage() {
  const summary = getModelLibrarySummary({ id: "teacher-demo", role: "teacher", classId: "class-2401" });

  return (
    <PageFrame description="支持 STEP、GLB、OBJ 模型的元数据录入、分类和预览清单。" title="模型库">
      <div className="grid gap-4 xl:grid-cols-4">
        {summary.models.map((model) => (
          <div key={model.id} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft text-sm leading-6 text-muted-foreground">
            <p className="font-medium text-foreground">{model.name}</p>
            <p className="mt-1">格式：{model.format.toUpperCase()}</p>
            <p className="mt-1">分类：{model.category}</p>
            <p className="mt-1">标签：{model.tags.join(" / ")}</p>
          </div>
        ))}
      </div>
    </PageFrame>
  );
}

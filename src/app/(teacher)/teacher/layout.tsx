import { TeacherSidebar } from "@/components/shell/teacher-sidebar";
import { TeacherTopbar } from "@/components/shell/teacher-topbar";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:flex">
      <TeacherSidebar />
      <div className="min-w-0 flex-1">
        <TeacherTopbar />
        <main>{children}</main>
      </div>
    </div>
  );
}

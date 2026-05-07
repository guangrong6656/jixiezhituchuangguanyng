import { StudentBottomNav } from "@/components/shell/student-bottom-nav";
import { StudentHeader } from "@/components/shell/student-header";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pb-24 md:pb-10">
      <StudentHeader />
      <main>{children}</main>
      <StudentBottomNav />
    </div>
  );
}

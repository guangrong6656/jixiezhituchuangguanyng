import { BookOpen, Compass, FileText, Home, LayoutDashboard, Shield, Sparkles, UserCircle } from "lucide-react";

export const studentTabs = [
  { href: "/home", label: "首页", icon: Home },
  { href: "/preview", label: "预习", icon: BookOpen },
  { href: "/challenge", label: "闯关", icon: Compass },
  { href: "/homework", label: "作业", icon: FileText },
  { href: "/profile", label: "我的", icon: UserCircle }
];

export const teacherNavItems = [
  { href: "/teacher/dashboard", label: "数据大屏", icon: LayoutDashboard },
  { href: "/teacher/observation", label: "三看三记", icon: Sparkles },
  { href: "/teacher/review", label: "批阅复核", icon: Shield },
  { href: "/teacher/mental", label: "心理预警", icon: UserCircle },
  { href: "/teacher/class-management", label: "班级管理", icon: Home },
  { href: "/teacher/course-config", label: "课程配置", icon: BookOpen },
  { href: "/teacher/model-library", label: "模型库", icon: Compass },
  { href: "/teacher/preview-management", label: "预习管理", icon: FileText },
  { href: "/teacher/pre-lesson-analysis", label: "课前反馈", icon: LayoutDashboard },
  { href: "/teacher/class-summary", label: "课堂总结", icon: Sparkles },
  { href: "/teacher/showcase-admin", label: "展示与互评", icon: Shield }
];

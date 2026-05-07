import type { Metadata } from "next";

import { AppProviders } from "@/components/providers/app-providers";
import { FloatingAgent } from "@/components/shell/floating-agent";
import { OfflineBanner } from "@/components/shell/offline-banner";
import { RoleGuard } from "@/components/shell/role-guard";

import "./globals.css";

export const metadata: Metadata = {
  title: "机械制图闯关营",
  description: "中职机械制图 AI 教学 Web 平台壳子"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <AppProviders>
          <OfflineBanner />
          <RoleGuard>{children}</RoleGuard>
          <FloatingAgent />
        </AppProviders>
      </body>
    </html>
  );
}

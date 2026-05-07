"use client";

import { useState } from "react";

import { Bot } from "lucide-react";

import { useAppShellStore } from "@/store/app-shell";
import { AgentSupportDrawer } from "./agent-support-drawer";

export function FloatingAgent() {
  const unread = useAppShellStore((state) => state.unreadAgentMessages);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="fixed bottom-24 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-soft transition hover:scale-105 md:bottom-6"
        onClick={() => setOpen(true)}
        type="button"
      >
        <Bot className="h-6 w-6" />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">
            {unread}
          </span>
        ) : null}
      </button>
      <AgentSupportDrawer onClose={() => setOpen(false)} open={open} />
    </>
  );
}

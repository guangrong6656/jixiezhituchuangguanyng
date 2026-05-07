import { create } from "zustand";

import type { AppRole } from "@/lib/auth/roles";

type AppShellState = {
  role: AppRole;
  setRole: (role: AppRole) => void;
  unreadAgentMessages: number;
  setUnreadAgentMessages: (count: number) => void;
  isOfflineMode: boolean;
  setOfflineMode: (isOfflineMode: boolean) => void;
};

export const useAppShellStore = create<AppShellState>((set) => ({
  role: "student",
  setRole: (role) => set({ role }),
  unreadAgentMessages: 2,
  setUnreadAgentMessages: (count) => set({ unreadAgentMessages: count }),
  isOfflineMode: false,
  setOfflineMode: (isOfflineMode) => set({ isOfflineMode })
}));

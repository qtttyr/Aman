import { create } from "zustand"

import type { ConnectionStatus, EnvironmentProfile } from "@/types/survival"

interface AppState {
  connection: ConnectionStatus
  environment: EnvironmentProfile
  isRedMode: boolean
  lastSyncAt: string | null
  setConnection: (connection: ConnectionStatus) => void
  setEnvironment: (environment: EnvironmentProfile) => void
  setRedMode: (isRedMode: boolean) => void
  markSynced: () => void
}

export const useAppStore = create<AppState>((set) => ({
  connection: navigator.onLine ? "online" : "offline",
  environment: "forest",
  isRedMode: false,
  lastSyncAt: null,
  setConnection: (connection) => set({ connection }),
  setEnvironment: (environment) => set({ environment }),
  setRedMode: (isRedMode) => set({ isRedMode }),
  markSynced: () => set({ lastSyncAt: new Date().toISOString(), connection: navigator.onLine ? "online" : "offline" }),
}))

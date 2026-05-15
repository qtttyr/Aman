import { create } from "zustand"

import type { Coordinates, HealthStatus, ThreatType } from "@/types/survival"

interface UserState {
  coordinates: Coordinates
  health: HealthStatus
  threat: ThreatType
  note: string
  battery: number
  signal: number
  setCoordinates: (coordinates: Coordinates) => void
  setHealth: (health: HealthStatus) => void
  setThreat: (threat: ThreatType) => void
  setNote: (note: string) => void
  setBattery: (battery: number) => void
  setSignal: (signal: number) => void
}

export const useUserStore = create<UserState>((set) => ({
  coordinates: {
    lat: 0,
    lon: 0,
    accuracy: undefined,
    altitude: null,
    updatedAt: new Date().toISOString(),
  },
  health: "stable",
  threat: "lost",
  note: "",
  battery: 100,
  signal: 0,
  setCoordinates: (coordinates) => set({ coordinates }),
  setHealth: (health) => set({ health }),
  setThreat: (threat) => set({ threat }),
  setNote: (note) => set({ note }),
  setBattery: (battery) => set({ battery }),
  setSignal: (signal) => set({ signal }),
}))

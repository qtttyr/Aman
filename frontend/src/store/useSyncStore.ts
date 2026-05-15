import { create } from "zustand"

import { db, type OfflineQueueItem } from "@/lib/db"
import type { SOSPacket } from "@/types/survival"

interface SyncState {
  queue: OfflineQueueItem[]
  loading: boolean
  hydrateQueue: () => Promise<void>
  enqueueSOS: (packet: SOSPacket) => Promise<void>
  flushMockQueue: () => Promise<void>
}

export const useSyncStore = create<SyncState>((set, get) => ({
  queue: [],
  loading: false,
  hydrateQueue: async () => {
    const queue = await db.offlineQueue.orderBy("createdAt").toArray()
    set({ queue })
  },
  enqueueSOS: async (packet) => {
    const item: OfflineQueueItem = {
      id: `queue-${packet.id}`,
      type: "sos",
      payload: packet,
      createdAt: new Date().toISOString(),
    }
    await db.sosPackets.put(packet)
    await db.offlineQueue.put(item)
    set({ queue: [...get().queue.filter((entry) => entry.id !== item.id), item] })
  },
  flushMockQueue: async () => {
    set({ loading: true })
    await new Promise((resolve) => window.setTimeout(resolve, 700))
    await db.offlineQueue.clear()
    set({ queue: [], loading: false })
  },
}))

import Dexie, { type Table } from "dexie"

import type { AcademyCourse, RiskSnapshot, ShelterPoint, SOSPacket } from "@/types/survival"

export interface AcademyProgress {
  id: string
  courseId: string
  completedSteps: number[]
  updatedAt: string
}

export interface OfflineQueueItem {
  id: string
  type: "sos" | "risk"
  payload: SOSPacket | RiskSnapshot
  createdAt: string
}

class AmanOfflineDatabase extends Dexie {
  riskSnapshots!: Table<RiskSnapshot, string>
  sosPackets!: Table<SOSPacket, string>
  academyProgress!: Table<AcademyProgress, string>
  offlineQueue!: Table<OfflineQueueItem, string>
  mapShelters!: Table<ShelterPoint, string>
  academyCourses!: Table<AcademyCourse, string>

  constructor() {
    super("aman-offline")
    this.version(2).stores({
      riskSnapshots: "id, level, createdAt",
      sosPackets: "id, status, createdAt",
      academyProgress: "id, courseId, updatedAt",
      offlineQueue: "id, type, createdAt",
      mapShelters: "id, type, distanceKm",
      academyCourses: "id, environment, risk",
    })
  }
}

export const db = new AmanOfflineDatabase()

export async function seedOfflineDatabase(seed: {
  risk: RiskSnapshot
  courses: AcademyCourse[]
  shelters: ShelterPoint[]
}) {
  await Promise.all([
    db.riskSnapshots.put(seed.risk),
    db.academyCourses.bulkPut(seed.courses),
    db.mapShelters.bulkPut(seed.shelters),
  ])
}

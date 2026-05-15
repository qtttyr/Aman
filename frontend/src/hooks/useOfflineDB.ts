import { useCallback, useEffect, useState } from "react"

import { postAnalyzeLocation } from "@/api/services"
import { mockCourses, mockRisk, mockShelters } from "@/data/mock"
import { db, seedOfflineDatabase } from "@/lib/db"
import { useAppStore } from "@/store/useAppStore"
import { useUserStore } from "@/store/useUserStore"
import type { AcademyCourse, RiskSnapshot, ShelterPoint } from "@/types/survival"

export function useOfflineDB() {
  const [ready, setReady] = useState(false)
  const [risk, setRisk] = useState<RiskSnapshot>(mockRisk)
  const [courses, setCourses] = useState<AcademyCourse[]>(mockCourses)
  const [shelters, setShelters] = useState<ShelterPoint[]>(mockShelters)
  const [refreshing, setRefreshing] = useState(false)

  const coords = useUserStore((state) => state.coordinates)
  const environment = useAppStore((state) => state.environment)

  useEffect(() => {
    let mounted = true

    async function hydrate() {
      await seedOfflineDatabase({
        risk: mockRisk,
        courses: mockCourses,
        shelters: mockShelters,
      })

      const [riskRows, courseRows, shelterRows] = await Promise.all([
        db.riskSnapshots.orderBy("createdAt").reverse().toArray(),
        db.academyCourses.toArray(),
        db.mapShelters.orderBy("distanceKm").toArray(),
      ])

      if (!mounted) return
      setRisk(riskRows[0] ?? mockRisk)
      setCourses(courseRows)
      setShelters(shelterRows)
      setReady(true)
    }

    hydrate().catch(() => setReady(true))

    return () => {
      mounted = false
    }
  }, [])

  const refreshRisk = useCallback(async () => {
    setRefreshing(true)
    try {
      const result = await postAnalyzeLocation({
        coordinates: coords,
        environment,
      })
      if (result) {
        const snapshot = result.data as RiskSnapshot
        setRisk(snapshot)
        await db.riskSnapshots.put(snapshot)
      }
    } catch {
    } finally {
      setRefreshing(false)
    }
  }, [coords, environment])

  return { ready, risk, courses, shelters, refreshRisk, refreshing }
}

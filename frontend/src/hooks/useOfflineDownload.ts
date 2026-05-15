import { useState } from "react"

import { fetchPoi } from "@/api/services"
import { db } from "@/lib/db"
import type { ShelterPoint } from "@/types/survival"

const TILE_CACHE = "aman-tiles"

function tileCoords(
  lat: number,
  lon: number,
  zoom: number,
): { x: number; y: number } {
  const n = 2 ** zoom
  const x = Math.floor(((lon + 180) / 360) * n)
  const latRad = (lat * Math.PI) / 180
  const y = Math.floor((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n)
  return { x, y }
}

export function useOfflineDownload() {
  const [progress, setProgress] = useState<string | null>(null)

  async function downloadArea(
    lat: number,
    lon: number,
    radiusKm: number = 10,
  ): Promise<boolean> {
    setProgress("Downloading POI data...")

    try {
      const poiResult = await fetchPoi(lat, lon, radiusKm * 1000)
      if (poiResult) {
        const points = poiResult.data as ShelterPoint[]
        await db.mapShelters.bulkPut(points)
      }
    } catch {
    }

    setProgress("Downloading map tiles...")

    try {
      const cache = await caches.open(TILE_CACHE)
      const latDelta = (radiusKm / 111.32) * 0.5
      const lonDelta = (radiusKm / (111.32 * Math.cos((lat * Math.PI) / 180))) * 0.5

      const minLat = lat - latDelta
      const maxLat = lat + latDelta
      const minLon = lon - lonDelta
      const maxLon = lon + lonDelta

      const zoomLevels = [10, 11, 12, 13]
      let fetched = 0
      let total = 0

      for (const zoom of zoomLevels) {
        const nw = tileCoords(maxLat, minLon, zoom)
        const se = tileCoords(minLat, maxLon, zoom)

        for (let x = nw.x; x <= se.x; x++) {
          for (let y = nw.y; y <= se.y; y++) {
            total++
          }
        }
      }

      for (const zoom of zoomLevels) {
        const nw = tileCoords(maxLat, minLon, zoom)
        const se = tileCoords(minLat, maxLon, zoom)

        for (let x = nw.x; x <= se.x; x++) {
          for (let y = nw.y; y <= se.y; y++) {
            const url = `https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`
            const response = await fetch(url, { mode: "cors" })
            if (response.ok) {
              await cache.put(url, response.clone())
            }
            fetched++
            if (fetched % 20 === 0) {
              setProgress(`Tiles: ${fetched}/${total}`)
            }
          }
        }
      }

      setProgress(`Complete: ${fetched} tiles cached`)
      return true
    } catch {
      setProgress("Download failed")
      return false
    }
  }

  function clearProgress() {
    setProgress(null)
  }

  return { downloadArea, progress, clearProgress }
}

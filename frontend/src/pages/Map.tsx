import { MapPinLineIcon, MapTrifoldIcon, PathIcon } from "@phosphor-icons/react"
import { useCallback, useEffect, useRef, useState } from "react"

import { fetchPoi } from "@/api/services"
import { MapCanvas } from "@/components/features/map/MapCanvas"
import { MapControls } from "@/components/features/map/MapControls"
import { useOfflineDB } from "@/hooks/useOfflineDB"
import { useOfflineDownload } from "@/hooks/useOfflineDownload"
import { useAppStore } from "@/store/useAppStore"
import { useUserStore } from "@/store/useUserStore"
import type { ShelterPoint } from "@/types/survival"

export function Map() {
  const coordinates = useUserStore((state) => state.coordinates)
  const connection = useAppStore((state) => state.connection)
  const { shelters: cachedShelters } = useOfflineDB()
  const { downloadArea, progress } = useOfflineDownload()

  const [liveShelters, setLiveShelters] = useState<ShelterPoint[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [filterType, setFilterType] = useState<string | null>(null)
  const [routeMode, setRouteMode] = useState(false)
  const [routePoints, setRoutePoints] = useState<[number, number][]>([])
  const [showDownload, setShowDownload] = useState(false)
  const fetched = useRef(false)

  const shelters = liveShelters ?? cachedShelters
  const isOnline = connection === "online"

  useEffect(() => {
    if (fetched.current || !coordinates.lat) return
    fetched.current = true

    if (!isOnline) return

    setLoading(true)
    fetchPoi(coordinates.lat, coordinates.lon, 10000)
      .then((result) => {
        if (result) setLiveShelters(result.data as ShelterPoint[])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleMapClick = useCallback(
    (lngLat: [number, number]) => {
      if (routeMode) {
        setRoutePoints((prev) => [...prev, lngLat])
      }
    },
    [routeMode],
  )

  function handleDownload() {
    downloadArea(coordinates.lat, coordinates.lon, 10)
  }

  function clearRoute() {
    setRoutePoints([])
  }

  return (
    <div className="grid gap-3">
      <section className="app-card flex items-center justify-between p-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {liveShelters ? "Online" : "Offline ready"}
          </p>
          <h1 className="mt-1 text-3xl font-semibold">Map</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="app-chip">
            {loading ? "..." : `${shelters.length} points`}
          </span>
        </div>
      </section>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setRouteMode(!routeMode)}
          className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium ring-1 ring-white/10 transition ${
            routeMode
              ? "bg-primary text-primary-foreground ring-primary"
              : "bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          <PathIcon className="size-3.5" weight={routeMode ? "fill" : "regular"} />
          Route
        </button>
        <button
          type="button"
          onClick={() => setShowDownload(!showDownload)}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-card px-3 text-xs font-medium text-muted-foreground ring-1 ring-white/10 transition hover:text-foreground"
        >
          <MapTrifoldIcon className="size-3.5 text-primary" />
          Download
        </button>
        {routePoints.length > 1 && (
          <button
            type="button"
            onClick={clearRoute}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-card px-3 text-xs font-medium text-muted-foreground ring-1 ring-white/10 transition hover:text-foreground"
          >
            <MapPinLineIcon className="size-3.5" />
            Clear ({routePoints.length})
          </button>
        )}
      </div>

      {showDownload && (
        <section className="app-card p-3">
          <p className="text-xs font-medium text-muted-foreground">
            Download offline area (10 km radius)
          </p>
          {progress && (
            <p className="mt-1 text-xs text-primary">{progress}</p>
          )}
          <button
            type="button"
            onClick={handleDownload}
            disabled={!!progress && !progress.startsWith("Complete") && !progress.startsWith("Download failed")}
            className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-semibold text-primary-foreground transition active:scale-[0.99] disabled:opacity-70"
          >
            <MapTrifoldIcon className="size-3.5" />
            {progress?.startsWith("Complete")
              ? "Downloaded"
              : progress?.startsWith("Download failed")
                ? "Retry"
                : progress
                  ? "Downloading..."
                  : "Download"}
          </button>
        </section>
      )}

      <MapControls activeFilter={filterType} onChange={setFilterType} />
      <MapCanvas
        center={coordinates}
        shelters={shelters}
        filterType={filterType}
        routePoints={routePoints}
        onMapClick={handleMapClick}
      />

      {routePoints.length > 0 && (
        <section className="app-card p-3">
          <p className="text-xs font-medium text-muted-foreground">Route points</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {routePoints.map((p, i) => (
              <span key={i} className="rounded bg-muted px-2 py-1 text-[10px] text-muted-foreground">
                {i + 1}: {p[0].toFixed(4)}, {p[1].toFixed(4)}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="grid grid-cols-2 gap-3">
        {shelters.slice(0, 4).map((point) => (
          <div key={point.id} className="app-card p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="line-clamp-1 text-sm font-medium">{point.name}</p>
              <span className="text-xs text-primary">{point.safetyScore}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {point.distanceKm} km &middot; {point.type}
            </p>
          </div>
        ))}
      </section>
    </div>
  )
}

import "maplibre-gl/dist/maplibre-gl.css"

import maplibregl from "maplibre-gl"
import { useEffect, useRef } from "react"

import type { Coordinates, ShelterPoint } from "@/types/survival"

const POI_COLORS: Record<string, string> = {
  shelter: "#22c55e",
  water: "#3b82f6",
  medical: "#ef4444",
  signal: "#eab308",
}

function createAccuracyCircle(
  center: [number, number],
  radiusMeters: number,
): GeoJSON.Feature {
  const coords: [number, number][] = []
  const steps = 48
  for (let i = 0; i <= steps; i++) {
    const angle = ((i * 360) / steps) * (Math.PI / 180)
    const dx = radiusMeters * Math.cos(angle)
    const dy = radiusMeters * Math.sin(angle)
    const lat = center[1] + dy / 111320
    const lon = center[0] + dx / (111320 * Math.cos((center[1] * Math.PI) / 180))
    coords.push([lon, lat])
  }
  return {
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [coords] },
    properties: {},
  }
}

interface MapCanvasProps {
  center: Coordinates
  shelters: ShelterPoint[]
  filterType: string | null
  routePoints: [number, number][]
  onMapClick?: (lngLat: [number, number]) => void
  onMapLoad?: (map: maplibregl.Map) => void
}

export function MapCanvas({
  center,
  shelters,
  filterType,
  routePoints,
  onMapClick,
  onMapLoad,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const readyRef = useRef(false)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      center: [center.lon, center.lat],
      zoom: 11.8,
      attributionControl: false,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "OpenStreetMap",
          },
        },
        layers: [
          { id: "bg", type: "background", paint: { "background-color": "#171218" } },
          { id: "osm", type: "raster", source: "osm", paint: { "raster-opacity": 0.72 } },
        ],
      },
    })

    map.on("load", () => {
      map.addSource("user-dot", {
        type: "geojson",
        data: {
          type: "Feature",
          geometry: { type: "Point", coordinates: [center.lon, center.lat] },
          properties: {},
        },
      })

      map.addSource("user-accuracy", {
        type: "geojson",
        data: createAccuracyCircle(
          [center.lon, center.lat],
          center.accuracy ?? 50,
        ),
      })

      map.addSource("poi", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      })

      map.addSource("route", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      })

      map.addLayer({
        id: "user-accuracy-fill",
        type: "fill",
        source: "user-accuracy",
        paint: {
          "fill-color": "#3b82f6",
          "fill-opacity": 0.12,
        },
      })

      map.addLayer({
        id: "user-accuracy-outline",
        type: "line",
        source: "user-accuracy",
        paint: {
          "line-color": "#3b82f6",
          "line-opacity": 0.3,
          "line-width": 1,
        },
      })

      map.addLayer({
        id: "user-dot-layer",
        type: "circle",
        source: "user-dot",
        paint: {
          "circle-radius": 6,
          "circle-color": "#3b82f6",
          "circle-stroke-width": 3,
          "circle-stroke-color": "#ffffff",
        },
      })

      map.addLayer({
        id: "poi-layer",
        type: "circle",
        source: "poi",
        paint: {
          "circle-radius": 7,
          "circle-color": ["get", "color"],
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
          "circle-opacity": 0.85,
        },
      })

      map.addLayer({
        id: "route-line",
        type: "line",
        source: "route",
        paint: {
          "line-color": "#f97316",
          "line-width": 4,
          "line-opacity": 0.8,
        },
      })

      readyRef.current = true

      if (onMapLoad) onMapLoad(map)
    })

    if (onMapClick) {
      map.on("click", (e) => onMapClick([e.lngLat.lng, e.lngLat.lat]))
    }

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !readyRef.current) return

    const src = map.getSource("user-dot") as maplibregl.GeoJSONSource
    src?.setData({
      type: "Feature",
      geometry: { type: "Point", coordinates: [center.lon, center.lat] },
      properties: {},
    })

    const accSrc = map.getSource("user-accuracy") as maplibregl.GeoJSONSource
    accSrc?.setData(
      createAccuracyCircle([center.lon, center.lat], center.accuracy ?? 50),
    )
  }, [center.lat, center.lon, center.accuracy])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !readyRef.current) return

    const features: GeoJSON.Feature[] = shelters
      .filter((p) => !filterType || p.type === filterType)
      .map((p) => ({
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [p.coordinates.lon, p.coordinates.lat],
        },
        properties: {
          name: p.name,
          type: p.type,
          color: POI_COLORS[p.type] ?? "#888888",
          safetyScore: p.safetyScore,
          distanceKm: p.distanceKm,
        },
      }))

    const src = map.getSource("poi") as maplibregl.GeoJSONSource
    src?.setData({ type: "FeatureCollection", features })
  }, [shelters, filterType])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !readyRef.current) return

    const coords = routePoints.map((p) => [p[0], p[1]] as [number, number])
    const features: GeoJSON.Feature[] =
      coords.length > 1
        ? [
            {
              type: "Feature",
              geometry: { type: "LineString", coordinates: coords },
              properties: {},
            },
          ]
        : []

    const src = map.getSource("route") as maplibregl.GeoJSONSource
    src?.setData({ type: "FeatureCollection", features })
  }, [routePoints])

  return (
    <div
      ref={containerRef}
      className="h-[52vh] min-h-80 overflow-hidden rounded-xl bg-card ring-1 ring-white/10"
    />
  )
}

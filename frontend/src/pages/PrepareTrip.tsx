import {
  BackpackIcon,
  BooksIcon,
  CloudArrowDownIcon,
  SparkleIcon,
} from "@phosphor-icons/react"
import { useState } from "react"
import { Link } from "react-router-dom"

import { postAnalyzeLocation } from "@/api/services"
import { RiskIndicator } from "@/components/features/ai/RiskIndicator"
import { useOfflineDownload } from "@/hooks/useOfflineDownload"
import { useUserStore } from "@/store/useUserStore"
import type { RiskSnapshot } from "@/types/survival"

const terrains = [
  { value: "forest", label: "Forest" },
  { value: "mountain", label: "Mountain" },
  { value: "water", label: "Water" },
  { value: "urban", label: "Urban" },
] as const

export function PrepareTrip() {
  const coordinates = useUserStore((state) => state.coordinates)
  const { downloadArea, progress: dlProgress } = useOfflineDownload()
  const [terrain, setTerrain] = useState<string>("forest")
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<RiskSnapshot | null>(null)
  const [downloading, setDownloading] = useState<"map" | "none">("none")

  async function analyze() {
    setAnalyzing(true)
    setResult(null)
    try {
      const r = await postAnalyzeLocation({
        coordinates: { ...coordinates, updatedAt: new Date().toISOString() },
        environment: terrain as any,
      })
      if (r) setResult(r.data as RiskSnapshot)
    } catch {
    } finally {
      setAnalyzing(false)
    }
  }

  async function handleDownloadMap() {
    setDownloading("map")
    await downloadArea(coordinates.lat, coordinates.lon, 10)
    setDownloading("none")
  }

  return (
    <div className="grid gap-3">
      <section className="app-card p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Pre-trip preparation
            </p>
            <h1 className="mt-1 text-3xl font-semibold">Prepare trip</h1>
          </div>
          <BackpackIcon className="size-6 text-primary" weight="fill" />
        </div>
      </section>

      <section className="app-card p-4">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Select terrain type
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {terrains.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTerrain(t.value)}
              className={`rounded-lg px-4 py-3 text-sm font-medium transition ${
                terrain === t.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={analyze}
          disabled={analyzing || !coordinates.lat}
          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition active:scale-[0.99] disabled:opacity-70"
        >
          <SparkleIcon className="size-4" weight="fill" />
          {analyzing ? "Analyzing..." : "Analyze & prepare"}
        </button>
      </section>

      {result && (
        <>
          <RiskIndicator level={result.level} score={result.score} />

          <section className="app-card p-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Recommendations
            </p>
            <div className="mt-3 grid gap-2">
              {result.recommendations.map((r, i) => (
                <div key={i} className="rounded-lg bg-muted/45 px-3 py-2 text-xs leading-5 text-muted-foreground">
                  &bull; {r}
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleDownloadMap}
              disabled={downloading === "map"}
              className="app-card flex flex-col items-center justify-center gap-2 p-4 transition active:scale-[0.99] disabled:opacity-50"
            >
              <CloudArrowDownIcon className="size-6 text-primary" weight="fill" />
              <p className="text-sm font-medium">
                {dlProgress && dlProgress.includes("Complete") ? "Downloaded" : "Download map"}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {dlProgress || "Offline area + POI"}
              </p>
            </button>
            <button
              type="button"
              className="app-card flex flex-col items-center justify-center gap-2 p-4 transition active:scale-[0.99]"
            >
              <BooksIcon className="size-6 text-primary" weight="fill" />
              <p className="text-sm font-medium">Download guides</p>
              <p className="text-[10px] text-muted-foreground">Survival checklists</p>
            </button>
          </section>

          <section className="app-card p-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Hazards</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {result.recommendations.slice(0, 4).map((r, i) => (
                <span key={i} className="rounded-lg bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
                  {r.split(" ").slice(0, 3).join(" ")}...
                </span>
              ))}
            </div>
          </section>
        </>
      )}

      <Link
        to="/"
        className="flex h-10 items-center justify-center rounded-lg bg-muted text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        Back to dashboard
      </Link>
    </div>
  )
}

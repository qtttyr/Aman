import {
  BackpackIcon,
  BatteryMediumIcon,
  BooksIcon,
  CloudRainIcon,
  MapTrifoldIcon,
  RadioButtonIcon,
  SparkleIcon,
  ThermometerSimpleIcon,
  WindIcon,
} from "@phosphor-icons/react"
import { useState } from "react"
import { Link } from "react-router-dom"

import { postAnalyzeLocation } from "@/api/services"
import { RiskIndicator } from "@/components/features/ai/RiskIndicator"
import { useOfflineDB } from "@/hooks/useOfflineDB"
import { useWeather } from "@/hooks/useWeather"
import { useAppStore } from "@/store/useAppStore"
import { useUserStore } from "@/store/useUserStore"
import type { RiskSnapshot } from "@/types/survival"

type ScanState = "idle" | "scanning" | "done" | "error"

export function Dashboard() {
  const { risk: cachedRisk, shelters, refreshRisk, refreshing } = useOfflineDB()
  const { weather, loading: weatherLoading } = useWeather()
  const { battery, signal, coordinates } = useUserStore()
  const environment = useAppStore((state) => state.environment)

  const [scan, setScan] = useState<ScanState>("idle")
  const [liveRisk, setLiveRisk] = useState<RiskSnapshot | null>(null)
  const [error, setError] = useState<string | null>(null)

  const nearest = shelters[0]
  const displayRisk = liveRisk ?? cachedRisk
  const displayWeather = weather ?? displayRisk.weather

  async function analyzeLocation() {
    setScan("scanning")
    setError(null)

    try {
      const result = await postAnalyzeLocation({
        coordinates,
        environment,
        weather: weather ?? undefined,
      })

      if (result) {
        setLiveRisk(result.data as RiskSnapshot)
        setScan("done")
      } else {
        await refreshRisk()
        setScan("done")
      }
    } catch {
      await refreshRisk()
      setScan("error")
      setError("Using cached data — backend unavailable")
    }
  }

  return (
    <div className="grid gap-3">
      <section className="app-card p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">AI location scan</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">
              {coordinates.lat !== 0
                ? `${coordinates.lat.toFixed(3)}, ${coordinates.lon.toFixed(3)}`
                : "Acquiring GPS..."}
            </h1>
          </div>
          {displayRisk && (
            <span className="rounded-lg bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
              {displayRisk.score}%
            </span>
          )}
        </div>

        {displayRisk && (
          <div className="mt-3 rounded-lg bg-muted/45 p-3">
            <p className="text-sm font-medium">{displayRisk.title}</p>
            {scan === "done" && liveRisk && (
              <div className="mt-2 grid gap-1">
                {liveRisk.recommendations.slice(0, 2).map((r, i) => (
                  <p key={i} className="text-xs leading-5 text-muted-foreground">&bull; {r}</p>
                ))}
              </div>
            )}
            {scan === "error" && error && (
              <p className="mt-1 text-xs text-muted-foreground">{error}</p>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={analyzeLocation}
          disabled={scan === "scanning" || refreshing || coordinates.lat === 0}
          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition active:scale-[0.99] disabled:opacity-70"
        >
          <SparkleIcon className="size-4" weight="fill" />
          {scan === "scanning" || refreshing
            ? "Analyzing..."
            : scan === "done"
              ? "Scan updated"
              : "Analyze location"}
        </button>
      </section>

      {displayRisk && (
        <RiskIndicator level={displayRisk.level} score={displayRisk.score} />
      )}

      <section className="app-card p-3">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Weather</p>
            <p className="text-sm font-medium">
              {weatherLoading ? "Loading..." : displayWeather.summary || `${displayWeather.temperature}°C`}
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <ThermometerSimpleIcon className="size-4 text-primary" />
            {displayWeather.temperature}°C
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>Wind {displayWeather.windSpeed} m/s</span>
          <span>Rain {displayWeather.precipitation} mm</span>
          <span>Pressure {displayWeather.pressure} hPa</span>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3">
        <Metric icon={WindIcon} label="Wind" value={`${displayWeather.windSpeed}`} unit="m/s" />
        <Metric icon={CloudRainIcon} label="Rain" value={`${displayWeather.precipitation}`} unit="mm" />
        <Metric icon={BatteryMediumIcon} label="Power" value={`${battery}`} unit="%" />
      </section>

      <section className="grid grid-cols-2 gap-3">
        <Action to="/map" icon={MapTrifoldIcon} label="Offline map" value={nearest ? `${nearest.distanceKm} km` : "ready"} />
        <Action to="/prepare" icon={BackpackIcon} label="Prepare trip" value="pre-trip" />
        <Action to="/academy" icon={BooksIcon} label="Survival guides" value="3 saved" />
        <Action to="/sos" icon={RadioButtonIcon} label="Signal tools" value={`${signal}%`} />
      </section>

      <section className="app-card flex items-center justify-between gap-3 p-3">
        <div>
          <p className="text-xs text-muted-foreground">Current GPS</p>
          <p className="app-tabular text-sm font-medium">
            {coordinates.lat !== 0
              ? `${coordinates.lat.toFixed(3)}, ${coordinates.lon.toFixed(3)}`
              : "No signal"}
          </p>
        </div>
        <Link to="/map" className="rounded-lg bg-muted px-3 py-2 text-xs font-medium text-muted-foreground">
          Open map
        </Link>
      </section>
    </div>
  )
}

function Metric({ icon: Icon, label, value, unit }: { icon: typeof WindIcon; label: string; value: string; unit: string }) {
  return (
    <div className="app-card p-3">
      <Icon className="size-4 text-primary" weight="bold" />
      <p className="mt-2 text-[11px] text-muted-foreground">{label}</p>
      <p className="app-tabular text-xl font-semibold">
        {value}
        <span className="text-xs text-muted-foreground">{unit}</span>
      </p>
    </div>
  )
}

function Action({
  to,
  icon: Icon,
  label,
  value,
}: {
  to: string
  icon: typeof MapTrifoldIcon
  label: string
  value: string
}) {
  return (
    <Link to={to} className="app-card block p-3 transition active:scale-[0.99]">
      <div className="flex items-center justify-between">
        <Icon className="size-5 text-primary" weight="fill" />
        <span className="text-xs text-muted-foreground">{value}</span>
      </div>
      <p className="mt-5 text-sm font-medium">{label}</p>
    </Link>
  )
}

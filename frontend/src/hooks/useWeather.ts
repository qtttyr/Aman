import { useEffect, useState } from "react"

import { fetchWeather } from "@/api/services"
import { useUserStore } from "@/store/useUserStore"
import type { WeatherSnapshot } from "@/types/survival"

interface WeatherState {
  weather: WeatherSnapshot | null
  loading: boolean
  error: string | null
  source: "backend" | "cache" | "none"
}

export function useWeather() {
  const coords = useUserStore((state) => state.coordinates)
  const [state, setState] = useState<WeatherState>({
    weather: null,
    loading: true,
    error: null,
    source: "none",
  })

  useEffect(() => {
    let cancelled = false

    async function load() {
      const result = await fetchWeather(coords.lat, coords.lon)
      if (cancelled) return

      if (result) {
        setState({
          weather: result.data,
          loading: false,
          error: null,
          source: "backend",
        })
      } else {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: "Weather unavailable offline",
          source: "none",
        }))
      }
    }

    if (coords.lat) load()

    return () => {
      cancelled = true
    }
  }, [])

  return state
}

export const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:8000"

export const endpoints = {
  health: "/health",
  weather: "/api/v1/weather",
  risk: "/api/v1/ai/risk",
  guide: "/api/v1/ai/guide",
  sos: "/api/v1/sos",
  sync: "/api/v1/sync",
  analyzeLocation: "/api/v1/analyze-location",
  poi: "/api/v1/poi",
} as const

export function apiUrl(path: string) {
  return `${API_BASE_URL}${path}`
}

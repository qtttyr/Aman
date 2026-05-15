export type EnvironmentProfile = "mountain" | "forest" | "water" | "urban"

export type RiskLevel = "low" | "medium" | "high" | "critical"

export type ConnectionStatus = "online" | "offline" | "syncing"

export type HealthStatus = "stable" | "injured" | "hypothermia" | "dehydrated"

export type ThreatType =
  | "wildfire"
  | "flood"
  | "earthquake"
  | "avalanche"
  | "lost"
  | "medical"

export interface Coordinates {
  lat: number
  lon: number
  accuracy?: number
  altitude?: number | null
  updatedAt: string
}

export interface WeatherSnapshot {
  temperature: number
  humidity: number
  windSpeed: number
  pressure: number
  precipitation: number
  summary: string
}

export interface RiskSnapshot {
  id: string
  level: RiskLevel
  score: number
  title: string
  summary: string
  recommendations: string[]
  weather: WeatherSnapshot
  createdAt: string
}

export interface SOSSensorPacket {
  battery: number
  signal: number
  lightBeacon: boolean
  audioBeacon: boolean
}

export interface SOSPacket {
  id: string
  coordinates: Coordinates
  health: HealthStatus
  threat: ThreatType
  note: string
  sensors: SOSSensorPacket
  status: "draft" | "queued" | "sent"
  createdAt: string
}

export interface AcademyCourse {
  id: string
  title: string
  environment: EnvironmentProfile
  duration: string
  risk: RiskLevel
  summary: string
  steps: string[]
}

export interface ShelterPoint {
  id: string
  name: string
  type: "shelter" | "water" | "medical" | "signal"
  distanceKm: number
  coordinates: Coordinates
  safetyScore: number
}

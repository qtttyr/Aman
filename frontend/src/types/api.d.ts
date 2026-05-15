import type {
  Coordinates,
  EnvironmentProfile,
  HealthStatus,
  RiskSnapshot,
  SOSPacket,
  ThreatType,
  WeatherSnapshot,
} from "./survival"

export interface ApiResult<T> {
  data: T
  source: "mock" | "backend"
  cachedAt: string
}

export interface RiskRequest {
  coordinates: Coordinates
  environment: EnvironmentProfile
  weather: WeatherSnapshot
}

export interface AnalyzeLocationRequest {
  coordinates: Coordinates
  environment?: EnvironmentProfile
  weather?: WeatherSnapshot
}

export interface GuideRequest {
  environment: EnvironmentProfile
  health: HealthStatus
  threat: ThreatType
  note?: string
}

export interface GuideResponse {
  title: string
  answer: string
  checklist: string[]
}

export interface SyncResponse {
  accepted: string[]
  rejected: string[]
}

export type RiskResponse = RiskSnapshot
export type SOSResponse = SOSPacket

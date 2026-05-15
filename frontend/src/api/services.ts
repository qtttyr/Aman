import { apiRequest } from "@/api/axios"
import { endpoints } from "@/api/endpoints"
import type {
  AnalyzeLocationRequest,
  ApiResult,
  GuideRequest,
  GuideResponse,
  RiskRequest,
  SyncResponse,
} from "@/types/api"
import type { RiskSnapshot, ShelterPoint, SOSPacket, WeatherSnapshot } from "@/types/survival"

async function get<T>(path: string): Promise<T | null> {
  try {
    return await apiRequest<T>(path, { method: "GET" })
  } catch {
    return null
  }
}

async function post<T>(path: string, body: unknown): Promise<T | null> {
  try {
    return await apiRequest<T>(path, { method: "POST", body })
  } catch {
    return null
  }
}

export async function fetchHealth(): Promise<ApiResult<{ status: string }> | null> {
  return get(endpoints.health)
}

export async function fetchWeather(
  lat: number,
  lon: number,
): Promise<ApiResult<WeatherSnapshot> | null> {
  return get(`${endpoints.weather}?lat=${lat}&lon=${lon}`)
}

export async function fetchWeatherForecast(
  lat: number,
  lon: number,
  hours = 24,
): Promise<ApiResult<WeatherSnapshot[]> | null> {
  return get(`${endpoints.weather}/forecast?lat=${lat}&lon=${lon}&hours=${hours}`)
}

export async function postAnalyzeRisk(
  request: RiskRequest,
): Promise<ApiResult<RiskSnapshot> | null> {
  return post(endpoints.risk, request)
}

export async function postAnalyzeLocation(
  request: AnalyzeLocationRequest,
): Promise<ApiResult<RiskSnapshot> | null> {
  return post(endpoints.analyzeLocation, request)
}

export async function postGuide(
  request: GuideRequest,
): Promise<ApiResult<GuideResponse> | null> {
  return post(endpoints.guide, request)
}

export async function postSos(
  packet: SOSPacket,
): Promise<ApiResult<SOSPacket> | null> {
  return post(endpoints.sos, packet)
}

export async function fetchSosPackets(): Promise<ApiResult<SOSPacket[]> | null> {
  return get(endpoints.sos)
}

export async function postSync(
  items: unknown[],
): Promise<SyncResponse | null> {
  return post(endpoints.sync, items)
}

export async function fetchPoi(
  lat: number,
  lon: number,
  radius = 5000,
  types?: string,
): Promise<ApiResult<ShelterPoint[]> | null> {
  let url = `${endpoints.poi}?lat=${lat}&lon=${lon}&radius=${radius}`
  if (types) url += `&types=${types}`
  return get(url)
}

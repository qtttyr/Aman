from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class EnvironmentProfile(str, Enum):
    mountain = "mountain"
    forest = "forest"
    water = "water"
    urban = "urban"


class RiskLevel(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class Verdict(str, Enum):
    safe = "safe"
    caution = "caution"
    avoid = "avoid"


class HealthStatus(str, Enum):
    stable = "stable"
    injured = "injured"
    hypothermia = "hypothermia"
    dehydrated = "dehydrated"


class ThreatType(str, Enum):
    wildfire = "wildfire"
    flood = "flood"
    earthquake = "earthquake"
    avalanche = "avalanche"
    lost = "lost"
    medical = "medical"


class ConnectionStatus(str, Enum):
    online = "online"
    offline = "offline"
    syncing = "syncing"


class SOSPacketStatus(str, Enum):
    draft = "draft"
    queued = "queued"
    sent = "sent"


class Coordinates(BaseModel):
    lat: float = Field(..., ge=-90, le=90)
    lon: float = Field(..., ge=-180, le=180)
    accuracy: float | None = None
    altitude: float | None = None
    updatedAt: str | None = None


class WeatherSnapshot(BaseModel):
    temperature: float = 0
    humidity: float = 0
    windSpeed: float = 0
    pressure: float = 0
    precipitation: float = 0
    summary: str = ""


class SOSSensorPacket(BaseModel):
    battery: float = 0
    signal: float = 0
    lightBeacon: bool = False
    audioBeacon: bool = False


class RiskSnapshot(BaseModel):
    id: str
    level: RiskLevel
    score: float
    title: str
    summary: str
    recommendations: list[str]
    weather: WeatherSnapshot
    createdAt: str


class SOSPacket(BaseModel):
    id: str
    coordinates: Coordinates
    health: HealthStatus
    threat: ThreatType
    note: str
    sensors: SOSSensorPacket
    status: SOSPacketStatus = SOSPacketStatus.queued
    createdAt: str


class ShelterPoint(BaseModel):
    id: str
    name: str
    type: str
    distanceKm: float
    coordinates: Coordinates
    safetyScore: float


class AiRiskOutput(BaseModel):
    verdict: Verdict
    score: float
    reasons: list[str]
    nextAction: str
    timeWindow: str
    hazards: list[str]
    recommendedOfflineDownloads: list[str]


class ApiResult(BaseModel):
    data: Any
    source: str
    cachedAt: str


class RiskRequest(BaseModel):
    coordinates: Coordinates
    environment: EnvironmentProfile
    weather: WeatherSnapshot


class GuideRequest(BaseModel):
    environment: EnvironmentProfile
    health: HealthStatus
    threat: ThreatType
    note: str | None = None


class GuideResponse(BaseModel):
    title: str
    answer: str
    checklist: list[str]


class SyncResponse(BaseModel):
    accepted: list[str]
    rejected: list[str]


class HealthResponse(BaseModel):
    status: str = "ok"
    version: str = "1.0.0"


class WeatherRequestParams(BaseModel):
    lat: float
    lon: float


class AnalyzeLocationRequest(BaseModel):
    coordinates: Coordinates
    environment: EnvironmentProfile = EnvironmentProfile.forest
    weather: WeatherSnapshot | None = None


class PoiRequestParams(BaseModel):
    lat: float
    lon: float
    radius: int = 5000


class SosPacketCreate(BaseModel):
    id: str | None = None
    coordinates: Coordinates
    health: HealthStatus
    threat: ThreatType
    note: str = ""
    sensors: SOSSensorPacket = Field(default_factory=SOSSensorPacket)
    createdAt: str | None = None


@dataclass
class SyncItem:
    id: str
    type: str
    payload: dict
    createdAt: str

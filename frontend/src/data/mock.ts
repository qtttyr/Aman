import type {
  AcademyCourse,
  Coordinates,
  RiskSnapshot,
  ShelterPoint,
  SOSPacket,
} from "@/types/survival"

export const mockCoordinates: Coordinates = {
  lat: 43.2389,
  lon: 76.8897,
  accuracy: 14,
  altitude: 862,
  updatedAt: new Date().toISOString(),
}

export const mockForecast = [
  { time: "06", temp: 4, risk: 42, wind: 18 },
  { time: "09", temp: 6, risk: 48, wind: 21 },
  { time: "12", temp: 8, risk: 54, wind: 24 },
  { time: "15", temp: 7, risk: 62, wind: 29 },
  { time: "18", temp: 5, risk: 74, wind: 31 },
  { time: "21", temp: 3, risk: 81, wind: 34 },
]

export const mockTripInsight = {
  place: "Ile-Alatau forest route",
  window: "Next 6 hours",
  verdict: "Go only with a marked return point",
  reason: "Cold wind rises after sunset and signal drops near the valley.",
}

export const mockRisk: RiskSnapshot = {
  id: "risk-almaty-forest-001",
  level: "high",
  score: 78,
  title: "High exposure risk",
  summary: "Cold wind, wet air and weak signal can turn a simple route into a survival situation.",
  recommendations: [
    "Mark your current position before moving.",
    "Keep one dry layer close to your body.",
    "Prepare light and audio beacons before dark.",
    "Move only between visible landmarks.",
  ],
  weather: {
    temperature: 5,
    humidity: 91,
    windSpeed: 28,
    pressure: 1007,
    precipitation: 62,
    summary: "Wet cold front",
  },
  createdAt: new Date().toISOString(),
}

export const mockCourses: AcademyCourse[] = [
  {
    id: "forest-orientation",
    title: "Lost in forest",
    environment: "forest",
    duration: "12 min",
    risk: "high",
    summary: "Stop panic, preserve energy and leave a clear trail for rescuers.",
    steps: [
      "Stop for two minutes and name the last clear landmark.",
      "Mark your direction with branches, stones or bright fabric.",
      "Turn on battery saver and keep the phone warm.",
      "Move only from one visible landmark to the next.",
    ],
  },
  {
    id: "hypothermia-first-hour",
    title: "Cold first hour",
    environment: "mountain",
    duration: "9 min",
    risk: "critical",
    summary: "The first actions when cold and moisture start taking control.",
    steps: [
      "Separate wet fabric from skin or cover it with a dry layer.",
      "Sit on a backpack, branches or rock to reduce heat loss.",
      "Drink slowly if water is not icy.",
      "Queue SOS and start the light beacon if moving is unsafe.",
    ],
  },
  {
    id: "water-signal",
    title: "Signal near water",
    environment: "water",
    duration: "7 min",
    risk: "medium",
    summary: "Stay visible near shore without wasting energy or taking extra risk.",
    steps: [
      "Move above the waterline and secure your gear.",
      "Create a high-contrast sign on open ground.",
      "Point light SOS toward the most open view.",
      "Do not enter water unless the exit is visible.",
    ],
  },
]

export const mockShelters: ShelterPoint[] = [
  {
    id: "shelter-01",
    name: "Dry pine slope",
    type: "shelter",
    distanceKm: 1.4,
    coordinates: { ...mockCoordinates, lat: 43.244, lon: 76.902 },
    safetyScore: 86,
  },
  {
    id: "water-01",
    name: "Slow creek",
    type: "water",
    distanceKm: 0.8,
    coordinates: { ...mockCoordinates, lat: 43.232, lon: 76.881 },
    safetyScore: 72,
  },
  {
    id: "signal-01",
    name: "Open signal point",
    type: "signal",
    distanceKm: 2.1,
    coordinates: { ...mockCoordinates, lat: 43.251, lon: 76.873 },
    safetyScore: 91,
  },
  {
    id: "medical-01",
    name: "Field aid point",
    type: "medical",
    distanceKm: 3.6,
    coordinates: { ...mockCoordinates, lat: 43.219, lon: 76.925 },
    safetyScore: 79,
  },
]

export const mockSosPacket: SOSPacket = {
  id: "sos-draft",
  coordinates: mockCoordinates,
  health: "stable",
  threat: "lost",
  note: "Need help. Weak signal. Moving slowly.",
  sensors: {
    battery: 67,
    signal: 18,
    lightBeacon: false,
    audioBeacon: false,
  },
  status: "draft",
  createdAt: new Date().toISOString(),
}

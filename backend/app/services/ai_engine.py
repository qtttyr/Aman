from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone

from app.core.config import settings
from app.core.constants import HEALTH_THRESHOLDS, TERRAIN_HAZARDS
from app.models.schemas import (
    AiRiskOutput,
    EnvironmentProfile,
    RiskLevel,
    RiskRequest,
    RiskSnapshot,
    Verdict,
    WeatherSnapshot,
)

SYSTEM_PROMPT = """You are Aman AI, a survival risk assessment expert. Analyze the location data and provide a structured JSON risk assessment.

You MUST respond with ONLY valid JSON (no markdown, no code fences) in this exact format:
{
  "verdict": "safe" | "caution" | "avoid",
  "score": <0-100 number>,
  "reasons": ["<reason1>", "<reason2>", ...],
  "nextAction": "<single actionable step>",
  "timeWindow": "<e.g. 'next 3 hours', 'check again at sunset'>",
  "hazards": ["<hazard1>", "<hazard2>", ...],
  "recommendedOfflineDownloads": ["<item1>", "<item2>", ...]
}

Consider: GPS coordinates, altitude, weather (temperature, wind, precipitation, pressure), terrain profile, environment type (mountain/forest/water/urban), time of day, signal level, battery, known POI.

Score guide:
- 0-20: Safe — no immediate threats
- 21-50: Caution — some risks, monitor conditions
- 51-100: Avoid — dangerous conditions, seek shelter"""

FALLBACK_PROMPT = """Analyze this survival situation. Return JSON with: verdict (safe/caution/avoid), score (0-100), reasons array, nextAction string, timeWindow string, hazards array, recommendedOfflineDownloads array. JSON only."""


def _compute_rule_based_risk(request: RiskRequest) -> AiRiskOutput:
    w = request.weather
    env = request.environment

    score = 0.0
    reasons: list[str] = []
    hazards: list[str] = []
    downloads: list[str] = []

    if w.temperature < HEALTH_THRESHOLDS["hypothermia_temp_c"]:
        score += 25
        reasons.append(f"Temperature {w.temperature}°C is below hypothermia threshold")
        hazards.append("hypothermia")
        downloads.append("hypothermia_first_aid_guide")

    if w.temperature > HEALTH_THRESHOLDS["heat_stroke_temp_c"]:
        score += 25
        reasons.append(f"Temperature {w.temperature}°C exceeds safe limit")
        hazards.append("heat_stroke")
        downloads.append("heat_stroke_prevention_guide")

    if w.windSpeed > HEALTH_THRESHOLDS["high_wind_ms"]:
        score += 20
        reasons.append(f"Wind speed {w.windSpeed}m/s is dangerously high")
        hazards.append("high_wind")
        downloads.append("storm_shelter_guide")

    if w.precipitation > HEALTH_THRESHOLDS["storm_precipitation_mm"]:
        score += 20
        reasons.append(f"Precipitation {w.precipitation}mm indicates storm conditions")
        hazards.append("storm")
        downloads.append("flash_flood_survival_guide")

    if w.humidity > 90:
        score += 10
        reasons.append("Extreme humidity above 90%")
        hazards.append("extreme_humidity")

    if w.pressure < 1000:
        score += 10
        reasons.append(f"Low pressure {w.pressure}hPa — storm approaching")
        hazards.append("approaching_storm")

    env_hazards = TERRAIN_HAZARDS.get(env.value, [])
    for h in env_hazards[:2]:
        hazards.append(h)
        downloads.append(f"{env.value}_survival_guide")

    score = min(score, 100)

    if score < 20:
        verdict = Verdict.safe
        action = "Conditions look good. Stay aware of your surroundings."
        window = "Next 6 hours"
    elif score < 50:
        verdict = Verdict.caution
        action = "Monitor weather changes and have an escape plan ready."
        window = "Next 3 hours"
    else:
        verdict = Verdict.avoid
        action = "Seek shelter immediately. Do not travel."
        window = "Next 1 hour"

    if not reasons:
        reasons.append("No significant risk factors detected based on available data.")

    return AiRiskOutput(
        verdict=verdict,
        score=round(score, 1),
        reasons=reasons,
        nextAction=action,
        timeWindow=window,
        hazards=hazards,
        recommendedOfflineDownloads=list(set(downloads)),
    )


async def _call_gemini(request: RiskRequest) -> AiRiskOutput | None:
    api_key = settings.gemini_api_key
    if not api_key:
        return None

    try:
        import google.generativeai as genai

        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-2.0-flash")

        prompt = f"""{SYSTEM_PROMPT}

Location Data:
- Coordinates: {request.coordinates.lat}, {request.coordinates.lon}
- Altitude: {request.coordinates.altitude or 'N/A'}
- Environment: {request.environment.value}
- Temperature: {request.weather.temperature}°C
- Humidity: {request.weather.humidity}%
- Wind Speed: {request.weather.windSpeed}m/s
- Pressure: {request.weather.pressure}hPa
- Precipitation: {request.weather.precipitation}mm"""

        response = await model.generate_content_async(prompt)
        text = response.text.strip()
        text = text.removeprefix("```json").removeprefix("```").removesuffix("```").strip()

        data = json.loads(text)
        return AiRiskOutput(**data)
    except Exception:
        return None


async def _call_groq(request: RiskRequest) -> AiRiskOutput | None:
    api_key = settings.groq_api_key
    if not api_key:
        return None

    try:
        from groq import AsyncGroq

        client = AsyncGroq(api_key=api_key)

        prompt = f"""{FALLBACK_PROMPT}

Location: {request.coordinates.lat}, {request.coordinates.lon}
Altitude: {request.coordinates.altitude or 'N/A'}
Environment: {request.environment.value}
Weather: temp {request.weather.temperature}°C, humidity {request.weather.humidity}%, wind {request.weather.windSpeed}m/s, pressure {request.weather.pressure}hPa, precipitation {request.weather.precipitation}mm"""

        response = await client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
            temperature=0.3,
        )

        text = response.choices[0].message.content or ""
        data = json.loads(text)
        return AiRiskOutput(**data)
    except Exception:
        return None


def _map_verdict_to_risk(verdict: Verdict, score: float) -> tuple[RiskLevel, str, str]:
    mapping = {
        Verdict.safe: (RiskLevel.low, "Safe to proceed", "Conditions appear favorable."),
        Verdict.caution: (
            RiskLevel.medium if score < 35 else RiskLevel.high,
            "Exercise caution",
            "Some risk factors detected. Stay vigilant.",
        ),
        Verdict.avoid: (RiskLevel.critical, "Avoid area", "Dangerous conditions detected. Seek shelter."),
    }
    return mapping[verdict]


def _ai_output_to_risk_snapshot(ai: AiRiskOutput, weather: WeatherSnapshot) -> RiskSnapshot:
    level, title, summary = _map_verdict_to_risk(ai.verdict, ai.score)
    return RiskSnapshot(
        id=uuid.uuid4().hex[:12],
        level=level,
        score=ai.score,
        title=title,
        summary=summary,
        recommendations=ai.reasons + [ai.nextAction],
        weather=weather,
        createdAt=datetime.now(timezone.utc).isoformat(),
    )


class AiEngine:
    async def analyze(self, request: RiskRequest) -> RiskSnapshot:
        result: AiRiskOutput | None = None

        if settings.gemini_api_key:
            result = await _call_gemini(request)

        if result is None and settings.groq_api_key:
            result = await _call_groq(request)

        if result is None:
            result = _compute_rule_based_risk(request)

        return _ai_output_to_risk_snapshot(result, request.weather)

    async def generate_guide(self, request) -> dict:
        return {
            "title": f"Survival Guide: {request.threat.value}",
            "answer": f"Stay calm and assess your situation. Environment: {request.environment.value}. "
                      f"Health status: {request.health.value}. Threat: {request.threat.value}.",
            "checklist": [
                "Check immediate surroundings for danger",
                "Assess injuries and apply first aid",
                "Find or build shelter",
                "Locate water source",
                "Signal for help",
                "Conserve energy and phone battery",
            ],
        }


ai_engine = AiEngine()

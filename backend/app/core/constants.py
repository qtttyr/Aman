from typing import Final

RISK_WEATHER: Final[dict] = {
    "temperature_min_c": -10,
    "temperature_max_c": 45,
    "wind_speed_max_ms": 20,
    "precipitation_max_mm": 50,
    "pressure_min_hpa": 980,
}

HEALTH_THRESHOLDS: Final[dict] = {
    "hypothermia_temp_c": 5,
    "heat_stroke_temp_c": 40,
    "high_wind_ms": 15,
    "storm_precipitation_mm": 30,
}

TERRAIN_HAZARDS: Final[dict] = {
    "mountain": ["avalanche", "hypothermia", "fall", "crevasse"],
    "forest": ["wildfire", "wild_animals", "getting_lost"],
    "water": ["drowning", "hypothermia", "dehydration"],
    "urban": ["structural_collapse", "fire", "looting"],
}

ENVIRONMENT_PROFILES: Final[list[str]] = ["mountain", "forest", "water", "urban"]

RISK_LEVELS: Final[list[str]] = ["low", "medium", "high", "critical"]

SOS_EXPIRY_HOURS: Final[int] = 48

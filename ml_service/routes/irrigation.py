from fastapi import APIRouter
from pydantic import BaseModel
from utils.weather_api import get_weather_and_soil

router = APIRouter()

class IrrigationRequest(BaseModel):
    lat:          float
    lon:          float
    crop:         str  = "default"
    growth_stage: str  = "mid"

CROP_THRESHOLDS = {
    "rice": 0.35, "wheat": 0.25, "tomato": 0.28,
    "potato": 0.30, "maize": 0.25, "cotton": 0.22,
    "sugarcane": 0.32, "default": 0.25
}


def _day_plan(date_label: str, soil: float, rain: float, temp: float, threshold: float):
    if rain > 5:
        return {
            "date": date_label,
            "irrigate": False,
            "liters": 0,
            "duration_minutes": 0,
            "reason": "ಮಳೆ ಸಾಧ್ಯತೆ ಹೆಚ್ಚು — ನೀರಾವರಿ ಅಗತ್ಯವಿಲ್ಲ.",
            "rainfall": round(rain, 2),
            "temperature": round(temp, 1),
            "soil_moisture": round(soil, 4),
        }

    if soil < threshold:
        liters = max(200, int((threshold - soil) * 10000 * 10))
        return {
            "date": date_label,
            "irrigate": True,
            "liters": liters,
            "duration_minutes": max(1, int(liters / 500)),
            "reason": "ಮಣ್ಣಿನ ತೇವಾಂಶ ಕಡಿಮೆ ಇದೆ — ನೀರಾವರಿ ಅಗತ್ಯ.",
            "rainfall": round(rain, 2),
            "temperature": round(temp, 1),
            "soil_moisture": round(soil, 4),
        }

    return {
        "date": date_label,
        "irrigate": False,
        "liters": 0,
        "duration_minutes": 0,
        "reason": "ತೇವಾಂಶ ಸಾಕಷ್ಟಿದೆ — ನೀರಾವರಿ ಬೇಡ.",
        "rainfall": round(rain, 2),
        "temperature": round(temp, 1),
        "soil_moisture": round(soil, 4),
    }

@router.post("/predict/irrigation")
async def get_irrigation_advice(req: IrrigationRequest):
    weather = get_weather_and_soil(req.lat, req.lon)

    if not weather:
        return { "success": False, "message": "Could not fetch weather data" }

    soil      = weather["soil_moisture_root"]
    rain      = weather["precipitation"]
    threshold = CROP_THRESHOLDS.get(req.crop.lower(), 0.25)

    if rain > 5:
        water_today       = False
        reason            = "ಇಂದು ಮಳೆ ನಿರೀಕ್ಷಿತವಿದೆ. ನೀರಾವರಿ ಅಗತ್ಯವಿಲ್ಲ."
        liters_per_hectare = 0
        duration_minutes  = 0
    elif soil < threshold:
        water_today        = True
        reason             = f"ಮಣ್ಣಿನ ತೇವಾಂಶ ({soil}) ಕಡಿಮೆಯಾಗಿದೆ. ನೀರಾವರಿ ಅಗತ್ಯ."
        liters_per_hectare = int((threshold - soil) * 10000 * 10)
        duration_minutes   = max(1, int(liters_per_hectare / 500))
    else:
        water_today        = False
        reason             = f"ಮಣ್ಣಿನ ತೇವಾಂಶ ({soil}) ಸಾಕಾಗಿದೆ. ಇಂದು ನೀರಾವರಿ ಬೇಡ."
        liters_per_hectare = 0
        duration_minutes   = 0

    forecast = weather["forecast_7_days"]
    weekly_plan = []
    for i in range(min(7, len(forecast["dates"]))):
        weekly_plan.append(
            _day_plan(
                forecast["dates"][i],
                forecast["soil_moisture"][i],
                forecast["rainfall"][i],
                forecast["temperature"][i],
                threshold,
            )
        )

    weather_summary = {
        "temperature": weather["temperature"],
        "humidity": weather["humidity"],
        "rainfall": weather["precipitation"],
        "wind_speed": weather["wind_speed"],
    }

    return {
        "success":             True,
        "water_today":         water_today,
        "reason":              reason,
        "liters":              liters_per_hectare,
        "liters_per_hectare":  liters_per_hectare,
        "duration_minutes":    duration_minutes,
        "weather":             weather_summary,
        "current_conditions":  {
            "soil_moisture_surface": weather["soil_moisture_surface"],
            "soil_moisture_root":    weather["soil_moisture_root"],
            "soil_moisture_deep":    weather["soil_moisture_deep"],
            "temperature":           weather["temperature"],
            "humidity":              weather["humidity"],
            "rainfall_today":        weather["precipitation"],
            "wind_speed":            weather["wind_speed"]
        },
        "forecast_7_days": weather["forecast_7_days"],
        "weekly_plan": weekly_plan,
    }

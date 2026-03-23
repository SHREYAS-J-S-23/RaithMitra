import requests
from datetime import datetime


def get_weather_and_soil(lat, lon):
    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": lat,
        "longitude": lon,
        "hourly": ",".join([
            "soil_moisture_0_1cm",
            "soil_moisture_1_3cm",
            "soil_moisture_3_9cm",
            "temperature_2m",
            "precipitation",
            "relative_humidity_2m",
            "wind_speed_10m",
        ]),
        "forecast_days": 7,
        "timezone": "Asia/Kolkata",
    }

    try:
        res = requests.get(url, params=params, timeout=10)
        res.raise_for_status()
        data = res.json()
    except Exception as e:
        print(f"Open-Meteo error: {e}")
        return None

    hourly = data.get("hourly", {})
    if not hourly or not hourly.get("time"):
        return None

    now = datetime.now().strftime("%Y-%m-%dT%H:00")

    try:
        idx = hourly["time"].index(now)
    except ValueError:
        idx = 0

    return {
        "soil_moisture_surface": round(hourly["soil_moisture_0_1cm"][idx], 4),
        "soil_moisture_root": round(hourly["soil_moisture_1_3cm"][idx], 4),
        "soil_moisture_deep": round(hourly["soil_moisture_3_9cm"][idx], 4),
        "temperature": round(hourly["temperature_2m"][idx], 1),
        "precipitation": round(hourly["precipitation"][idx], 2),
        "humidity": round(hourly["relative_humidity_2m"][idx], 1),
        "wind_speed": round(hourly["wind_speed_10m"][idx], 1),
        "forecast_7_days": {
            "dates": hourly["time"][::24][:7],
            "rainfall": [round(v, 2) for v in hourly["precipitation"][::24][:7]],
            "temperature": [round(v, 1) for v in hourly["temperature_2m"][::24][:7]],
            "soil_moisture": [round(v, 4) for v in hourly["soil_moisture_1_3cm"][::24][:7]],
        },
    }

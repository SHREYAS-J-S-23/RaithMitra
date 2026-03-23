import requests
import json
from typing import Dict, Optional

NASA_POWER_API_BASE = "https://power.larc.nasa.gov/api/temporal/daily/point"

def get_weather_data(
    lat: float,
    lon: float,
    start_date: str,
    end_date: str,
    parameters: str = "T2M,PRECTOTCORR,RH2M,WS2M"
) -> Optional[Dict]:
    """
    Fetch weather data from NASA POWER API.

    Args:
        lat: Latitude
        lon: Longitude
        start_date: Start date (YYYY-MM-DD)
        end_date: End date (YYYY-MM-DD)
        parameters: Comma-separated parameter codes

    Returns:
        Dict containing weather data or None if request fails
    """
    params = {
        "latitude": lat,
        "longitude": lon,
        "start": start_date,
        "end": end_date,
        "parameters": parameters,
        "community": "AG",
        "format": "JSON"
    }

    try:
        response = requests.get(NASA_POWER_API_BASE, params=params, timeout=30)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Error fetching NASA data: {e}")
        return None
    except json.JSONDecodeError as e:
        print(f"Error parsing NASA API response: {e}")
        return None

def calculate_irrigation_schedule(weather_data: Dict) -> Dict:
    """
    Calculate irrigation recommendations based on weather data.

    Args:
        weather_data: Dictionary containing NASA POWER API response

    Returns:
        Dictionary with irrigation schedule recommendations
    """
    try:
        properties = weather_data.get("properties", {})
        parameter_data = properties.get("parameter", {})

        # Extract parameters
        temperature = parameter_data.get("T2M", {})  # Average temperature (C)
        precipitation = parameter_data.get("PRECTOTCORR", {})  # Precipitation (mm/day)
        humidity = parameter_data.get("RH2M", {})  # Relative humidity (%)
        wind_speed = parameter_data.get("WS2M", {})  # Wind speed (m/s)

        # Calculate 7-day schedule
        schedule = []
        dates = list(temperature.keys())

        for i, date in enumerate(dates[:7]):
            temp_val = temperature.get(date, 0)
            rain_val = precipitation.get(date, 0)
            humid_val = humidity.get(date, 0)
            wind_val = wind_speed.get(date, 0)

            # Simple irrigation rules based on weather parameters
            # These are heuristic rules - in practice, these could be improved with a proper model

            # Calculate crop water requirement (simplified Penman-Monteith approach)
            # If high temp, low humidity, or low rain, need more irrigation
            irrigation_needed = False
            water_liters = 0
            duration_minutes = 0

            # Rule-based irrigation schedule
            if rain_val < 3.0:  # Low rainfall
                if temp_val > 25:  # High temperature
                    irrigation_needed = True
                    water_liters = 50 + (temp_val - 25) * 3
                    duration_minutes = 30 + int(temp_val - 25) * 2
                elif humid_val < 60:  # Low humidity
                    irrigation_needed = True
                    water_liters = 35
                    duration_minutes = 20
            else:  # Adequate rainfall
                irrigation_needed = False
                water_liters = 0
                duration_minutes = 0

            # Cap values
            water_liters = min(water_liters, 80)
            duration_minutes = min(duration_minutes, 60)

            schedule.append({
                "date": date,
                "irrigate": irrigation_needed,
                "water_liters": round(water_liters, 1),
                "duration_minutes": round(duration_minutes),
                "temperature": round(float(temp_val), 1),
                "precipitation": round(float(rain_val), 1),
                "humidity": round(float(humid_val), 1),
                "wind_speed": round(float(wind_val), 1)
            })

        return {
            "schedule": schedule,
            "location": properties.get("parameterInformation", {}),
            "message": "Irrigation schedule generated successfully"
        }

    except Exception as e:
        print(f"Error calculating irrigation schedule: {e}")
        return None

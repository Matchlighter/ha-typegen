// Curated from Home Assistant core weather.get_forecasts (tag 2026.12.2):
//   homeassistant/components/weather/services.py
//   homeassistant/components/weather/entity.py
//   homeassistant/components/weather/const.py
// Hand-maintained: re-sync against newer HA releases when response shapes change.
import type { HassEntityIdsOf } from '../entities.js'

/**
 * One forecast entry, in the units configured for the weather entity (`native_*` keys are converted to the plain keys
 * by HA before returning). Which keys are present depends on the integration and forecast type.
 */
export interface HassWeatherForecast {
  /** Start of the forecast period (ISO 8601) */
  datetime: string
  condition?: string | null
  humidity?: number | null
  precipitation_probability?: number | null
  cloud_coverage?: number | null
  precipitation?: number | null
  pressure?: number | null
  temperature?: number | null
  templow?: number | null
  apparent_temperature?: number | null
  dew_point?: number | null
  wind_bearing?: number | string | null
  wind_gust_speed?: number | null
  wind_speed?: number | null
  uv_index?: number | null
  /** Only for twice-daily forecasts */
  is_daytime?: boolean | null
}

/** Response of `weather.get_forecasts`, keyed by the targeted weather entities */
export type HassWeatherForecastsResponse = {
  [E in HassEntityIdsOf<'weather'>]?: { forecast: HassWeatherForecast[] }
}

import axios from 'axios';

interface GeocodingResponse {
  results: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country: string;
    admin1?: string;
  }>;
}

interface WeatherForecastResponse {
  latitude: number;
  longitude: number;
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    weathercode: number[];
  };
}

export interface CityLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  region?: string;
}

export interface WeatherForecast {
  date: string;
  maxTemperature: number;
  minTemperature: number;
  precipitation: number;
  weatherCode: number;
}

export class OpenMeteoService {
  private readonly geocodingApiUrl: string;
  private readonly weatherApiUrl: string;

  constructor() {
    this.geocodingApiUrl = process.env.OPEN_METEO_GEOCODING_API_URL || 'https://geocoding-api.open-meteo.com/v1/search';
    this.weatherApiUrl = process.env.OPEN_METEO_WEATHER_API_URL || 'https://api.open-meteo.com/v1/forecast';
  }


  /**
   * Search for cities based on partial or complete input
   */
  async searchCities(query: string, limit: number = 10): Promise<CityLocation[]> {
    try {
      const response = await axios.get<GeocodingResponse>(this.geocodingApiUrl, {
        params: {
          name: query,
          count: limit,
          language: 'en',
          format: 'json',
        },
      });

      return response.data.results.map((result) => ({
        id: result.id,
        name: result.name,
        latitude: result.latitude,
        longitude: result.longitude,
        country: result.country,
        region: result.admin1,
      }));
    } catch (error) {
      console.error('Error searching cities:', error);
      throw new Error('Failed to search for cities');
    }
  }

  /**
   * Get weather forecast for a city
   */
  async getWeatherForecast(
    latitude: number,
    longitude: number,
    days: number = 7
  ): Promise<WeatherForecast[]> {
    try {
      const response = await axios.get<WeatherForecastResponse>(this.weatherApiUrl, {
        params: {
          latitude,
          longitude,
          daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode',
          forecast_days: days,
          timezone: 'auto',
        },
      });

      const forecasts: WeatherForecast[] = [];
      const { daily } = response.data;

      for (let i = 0; i < daily.time.length; i++) {
        forecasts.push({
          date: daily.time[i],
          maxTemperature: daily.temperature_2m_max[i],
          minTemperature: daily.temperature_2m_min[i],
          precipitation: daily.precipitation_sum[i],
          weatherCode: daily.weathercode[i],
        });
      }

      return forecasts;
    } catch (error) {
      console.error('Error fetching weather forecast:', error);
      throw new Error('Failed to fetch weather forecast');
    }
  }
}

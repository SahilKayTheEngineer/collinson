import { WeatherForecast } from '../services/OpenMeteoService';
import { WeatherSchema } from '../schemas/WeatherSchema';
import { AppDataSource } from '../data-source';
import { WeatherCodeCondition } from '../models/WeatherCodeCondition';

/**
 * Helper function to map WeatherForecast to WeatherSchema
 */
export async function mapWeatherForecast(forecast: WeatherForecast): Promise<WeatherSchema> {
  const schema = new WeatherSchema();
  schema.date = forecast.date;
  schema.maxTemperature = forecast.maxTemperature;
  schema.minTemperature = forecast.minTemperature;
  schema.precipitation = forecast.precipitation;
  schema.weatherCode = forecast.weatherCode;
  schema.averageTemperature = (forecast.maxTemperature + forecast.minTemperature) / 2;
  schema.condition = await getWeatherCondition(forecast.weatherCode);
  return schema;
}

/**
 * Convert WMO weather code to human-readable condition from database
 */
export async function getWeatherCondition(weatherCode: number): Promise<string> {
  try {
    const weatherCodeRepository = AppDataSource.getRepository(WeatherCodeCondition);
    
    // Try exact match first
    let condition = await weatherCodeRepository.findOne({
      where: { weatherCode },
    });

    if (condition) {
      return condition.condition;
    }

    // Fallback to range matching for codes not in DB
    // Handle ranges like 1-3, 45-48, etc.
    if (weatherCode === 0) return 'Clear sky';
    if (weatherCode >= 1 && weatherCode <= 3) {
      const found = await weatherCodeRepository.findOne({ where: { weatherCode: weatherCode } });
      return found ? found.condition : 'Mainly clear, partly cloudy, overcast';
    }
    if (weatherCode >= 45 && weatherCode <= 48) {
      const found = await weatherCodeRepository.findOne({ where: { weatherCode: 45 } });
      return found ? found.condition : 'Foggy';
    }
    if (weatherCode >= 51 && weatherCode <= 67) {
      const found = await weatherCodeRepository.findOne({ where: { weatherCode: 51 } });
      return found ? found.condition : 'Drizzle and rain';
    }
    if (weatherCode >= 71 && weatherCode <= 77) {
      const found = await weatherCodeRepository.findOne({ where: { weatherCode: 71 } });
      return found ? found.condition : 'Snow';
    }
    if (weatherCode >= 80 && weatherCode <= 82) {
      const found = await weatherCodeRepository.findOne({ where: { weatherCode: 80 } });
      return found ? found.condition : 'Rain showers';
    }
    if (weatherCode >= 85 && weatherCode <= 86) {
      const found = await weatherCodeRepository.findOne({ where: { weatherCode: 85 } });
      return found ? found.condition : 'Snow showers';
    }
    if (weatherCode >= 95 && weatherCode <= 99) {
      const found = await weatherCodeRepository.findOne({ where: { weatherCode: 95 } });
      return found ? found.condition : 'Thunderstorm';
    }

    return 'Unknown';
  } catch (error) {
    console.error('Error fetching weather condition from database:', error);
    // Fallback to basic logic if DB fails
    return 'Unknown';
  }
}

import { Resolver, Query, Arg, Int } from 'type-graphql';
import { OpenMeteoService, WeatherForecast } from '../services/OpenMeteoService';
import { ActivityRankingService } from '../services/ActivityRankingService';
import { CitySchema } from '../schemas/CitySchema';
import { WeatherSchema } from '../schemas/WeatherSchema';
import { ActivityRankingSchema } from '../schemas/ActivityRankingSchema';
import { mapWeatherForecast } from '../helpers/weatherHelpers';
import { buildCityFullName } from '../helpers/cityHelpers';
import { validateCoordinates } from '../helpers/validationHelpers';

@Resolver()
export class TravelResolver {
  private openMeteoService: OpenMeteoService;
  private activityRankingService: ActivityRankingService;

  constructor() {
    this.openMeteoService = new OpenMeteoService();
    this.activityRankingService = new ActivityRankingService();
  }

  /**
   * Search for cities based on partial or complete user input
   */
  @Query(() => [CitySchema], {
    description: 'Get city suggestions based on partial or complete input',
  })
  async searchCities(
    @Arg('query', () => String) query: string,
    @Arg('limit', () => Int, { nullable: true, defaultValue: 10 }) limit?: number
  ): Promise<CitySchema[]> {
    if (!query || query.trim().length === 0) {
      throw new Error('Query cannot be empty');
    }

    const cities = await this.openMeteoService.searchCities(query.trim(), limit || 10);

    return cities.map((city) => {
      const schema = new CitySchema();
      schema.id = city.id;
      schema.name = city.name;
      schema.latitude = city.latitude;
      schema.longitude = city.longitude;
      schema.country = city.country;
      schema.region = city.region;
      schema.fullName = buildCityFullName(city.name, city.region, city.country);
      return schema;
    });
  }

  /**
   * Get weather forecast for a selected city
   */
  @Query(() => [WeatherSchema], {
    description: 'Get weather forecast for a city by latitude and longitude',
  })
  async getWeatherForecast(
    @Arg('latitude', () => Number) latitude: number,
    @Arg('longitude', () => Number) longitude: number,
    @Arg('days', () => Int, { nullable: true, defaultValue: 7 }) days?: number
  ): Promise<WeatherSchema[]> {
    validateCoordinates(latitude, longitude);

    const forecasts = await this.openMeteoService.getWeatherForecast(
      latitude,
      longitude,
      days || 7
    );

    return Promise.all(forecasts.map((forecast) => mapWeatherForecast(forecast)));
  }

  /**
   * Get activity rankings based on weather forecast for a city
   */
  @Query(() => [ActivityRankingSchema], {
    description: 'Get activity rankings based on weather forecast for a city',
  })
  async getActivityRankings(
    @Arg('latitude', () => Number) latitude: number,
    @Arg('longitude', () => Number) longitude: number,
    @Arg('date', () => String, { nullable: true }) date?: string
  ): Promise<ActivityRankingSchema[]> {
    validateCoordinates(latitude, longitude);

    // Get weather forecast
    const forecasts = await this.openMeteoService.getWeatherForecast(latitude, longitude, 7);

    // Use specific date if provided, otherwise use first forecast (today/tomorrow)
    let selectedForecast: WeatherForecast;
    if (date) {
      selectedForecast =
        forecasts.find((f) => f.date.startsWith(date)) || forecasts[0];
    } else {
      selectedForecast = forecasts[0];
    }

    // Calculate rankings
    return this.activityRankingService.calculateRankings(selectedForecast);
  }

  /**
   * Get weather forecast with activity rankings for a city
   */
  @Query(() => WeatherSchema, {
    description: 'Get weather forecast for a specific date with activity rankings',
    nullable: true,
  })
  async getWeatherWithRankings(
    @Arg('latitude', () => Number) latitude: number,
    @Arg('longitude', () => Number) longitude: number,
    @Arg('date', () => String, { nullable: true }) date?: string
  ): Promise<WeatherSchema | null> {
    validateCoordinates(latitude, longitude);

    const forecasts = await this.openMeteoService.getWeatherForecast(latitude, longitude, 7);

    let selectedForecast: WeatherForecast | undefined;
    if (date) {
      selectedForecast = forecasts.find((f) => f.date.startsWith(date));
    } else {
      selectedForecast = forecasts[0];
    }

    if (!selectedForecast) {
      return null;
    }

    return await mapWeatherForecast(selectedForecast);
  }
}

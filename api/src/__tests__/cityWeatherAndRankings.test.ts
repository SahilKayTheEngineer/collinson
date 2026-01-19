/**
 * City Weather and Activity Rankings Tests
 * 
 * Integration tests for the complete flow of selecting a city, retrieving weather,
 * and calculating activity rankings.
 * 
 * What this file tests:
 * - City selection from database
 * - Weather forecast retrieval from Open-Meteo API
 * - Weather data mapping to GraphQL schema
 * - Activity ranking calculations based on weather
 * - Integration of database → API → services → results
 * 
 * Test Type: Integration tests (uses real database and external API)
 */

import 'reflect-metadata';
import { AppDataSource } from '../data-source';
import { City } from '../models/City';
import { OpenMeteoService } from '../services/OpenMeteoService';
import { ActivityRankingService } from '../services/ActivityRankingService';
import { mapWeatherForecast } from '../helpers/weatherHelpers';
import { ActivityType } from '../schemas/ActivityRankingSchema';

describe('City Weather and Activity Rankings Tests', () => {
  let openMeteoService: OpenMeteoService;
  let activityRankingService: ActivityRankingService;

  beforeAll(async () => {
    console.log('\n🚀 Initializing services and database...');
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    openMeteoService = new OpenMeteoService();
    activityRankingService = new ActivityRankingService();
    console.log('✅ Services initialized\n');
  });

  afterAll(async () => {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });

  /**
   * Test Suite: City Selection from Database
   * 
   * Tests database lookup functionality for finding cities by name.
   */
  describe('City Selection from Database', () => {
    /**
     * Test: Database city lookup
     * 
     * What it tests:
     * - Queries database for a specific city name
     * - Verifies city object is returned with correct structure
     * - Validates city properties (id, name)
     */
    test('should find city in database', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📍 Test: Find city in database');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityRepository = AppDataSource.getRepository(City);
      const cityName = 'Cape Town';

      console.log(`\n🔍 Step 1: Searching database for "${cityName}"...`);
      const city = await cityRepository.findOne({
        where: { name: cityName },
      });

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: City object with name "${cityName}"`);
      console.log(`   Actual: ${city ? `Found "${city.name}" (ID: ${city.id})` : 'Not found'}`);
      expect(city).toBeDefined();
      expect(city?.name).toBe(cityName);
      expect(city?.id).toBeDefined();

      console.log('\n✅ Test PASSED: City found in database!\n');
    });

    /**
     * Test: Error handling for non-existent cities
     * 
     * What it tests:
     * - Queries database for a city that doesn't exist
     * - Verifies null is returned (not error thrown)
     * - Tests graceful error handling
     */
    test('should return null for non-existent city', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📍 Test: Non-existent city handling');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityRepository = AppDataSource.getRepository(City);
      const cityName = 'NonExistentCity123';

      console.log(`\n🔍 Step 1: Searching for non-existent city "${cityName}"...`);
      const city = await cityRepository.findOne({
        where: { name: cityName },
      });

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: null`);
      console.log(`   Actual: ${city === null ? 'null' : `Found: ${city?.name}`}`);
      expect(city).toBeNull();

      console.log('\n✅ Test PASSED: Correctly returns null for non-existent city!\n');
    });
  });

  /**
   * Test Suite: Weather Forecast Retrieval
   * 
   * Tests integration with Open-Meteo API for weather data retrieval
   * and mapping to application schemas.
   */
  describe('Weather Forecast Retrieval', () => {
    /**
     * Test: Weather forecast API integration
     * 
     * What it tests:
     * - Open-Meteo geocoding API (city name → coordinates)
     * - Open-Meteo weather API (coordinates → forecast)
     * - Forecast data structure (date, temperatures, precipitation, weather code)
     * - 7-day forecast retrieval
     */
    test('should get weather forecast for Cape Town', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🌤️  Test: Get weather forecast');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityName = 'Cape Town';
      
      console.log(`\n📍 Step 1: Getting coordinates for "${cityName}"...`);
      const cityLocations = await openMeteoService.searchCities(cityName, 1);
      const expectedMinLocations = 1;
      const actualLocations = cityLocations.length;
      
      console.log(`   Expected: At least ${expectedMinLocations} location`);
      console.log(`   Actual: ${actualLocations} location(s) found`);
      expect(actualLocations).toBeGreaterThan(0);

      const cityLocation = cityLocations[0];
      console.log(`   ✅ Found: ${cityLocation.name}, ${cityLocation.country}`);
      console.log(`      Coordinates: ${cityLocation.latitude}, ${cityLocation.longitude}`);
      
      expect(cityLocation.name.toLowerCase()).toContain('cape town');
      expect(cityLocation.latitude).toBeDefined();
      expect(cityLocation.longitude).toBeDefined();

      console.log(`\n🌤️  Step 2: Getting 7-day weather forecast...`);
      const forecasts = await openMeteoService.getWeatherForecast(
        cityLocation.latitude,
        cityLocation.longitude,
        7
      );

      const expectedMinDays = 1;
      const expectedMaxDays = 7;
      const actualDays = forecasts.length;
      console.log(`   Expected: Between ${expectedMinDays} and ${expectedMaxDays} days`);
      console.log(`   Actual: ${actualDays} days of forecast`);
      expect(actualDays).toBeGreaterThan(0);
      expect(actualDays).toBeLessThanOrEqual(7);

      const forecast = forecasts[0];
      console.log(`\n📊 Today's Forecast:`);
      console.log(`   Date: ${forecast.date}`);
      console.log(`   High: ${forecast.maxTemperature.toFixed(1)}°C`);
      console.log(`   Low: ${forecast.minTemperature.toFixed(1)}°C`);
      console.log(`   Precipitation: ${forecast.precipitation.toFixed(1)}mm`);
      console.log(`   Weather Code: ${forecast.weatherCode}`);

      expect(forecast.date).toBeDefined();
      expect(typeof forecast.maxTemperature).toBe('number');
      expect(typeof forecast.minTemperature).toBe('number');
      expect(typeof forecast.precipitation).toBe('number');
      expect(typeof forecast.weatherCode).toBe('number');

      console.log('\n✅ Test PASSED: Weather forecast retrieved successfully!\n');
    });

    /**
     * Test: Weather data mapping to GraphQL schema
     * 
     * What it tests:
     * - mapWeatherForecast helper function
     * - All required schema fields are present
     * - Average temperature calculation
     * - Weather condition mapping from database (weather code → condition)
     */
    test('should map weather forecast correctly', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🗺️  Test: Map weather forecast to schema');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityName = 'London';
      
      console.log(`\n📍 Step 1: Getting coordinates for "${cityName}"...`);
      const cityLocations = await openMeteoService.searchCities(cityName, 1);
      const cityLocation = cityLocations[0];
      
      console.log(`\n🌤️  Step 2: Getting weather forecast...`);
      const forecasts = await openMeteoService.getWeatherForecast(
        cityLocation.latitude,
        cityLocation.longitude,
        1
      );

      console.log(`\n🗺️  Step 3: Mapping forecast to WeatherSchema...`);
      const weatherSchema = await mapWeatherForecast(forecasts[0]);

      console.log(`\n✅ Result Check - All fields present:`);
      const checks = [
        { field: 'date', value: weatherSchema.date, expected: 'string' },
        { field: 'maxTemperature', value: weatherSchema.maxTemperature, expected: 'number' },
        { field: 'minTemperature', value: weatherSchema.minTemperature, expected: 'number' },
        { field: 'averageTemperature', value: weatherSchema.averageTemperature, expected: 'number' },
        { field: 'precipitation', value: weatherSchema.precipitation, expected: 'number' },
        { field: 'weatherCode', value: weatherSchema.weatherCode, expected: 'number' },
        { field: 'condition', value: weatherSchema.condition, expected: 'string' },
      ];

      checks.forEach(({ field, value, expected }) => {
        const actual = typeof value;
        const passed = actual === expected && value !== undefined && value !== null;
        console.log(`   ${passed ? '✅' : '❌'} ${field}: Expected ${expected}, Got ${actual}, Value: ${value}`);
        expect(value).toBeDefined();
      });

      // Verify average temperature calculation
      const expectedAvg = (forecasts[0].maxTemperature + forecasts[0].minTemperature) / 2;
      const actualAvg = weatherSchema.averageTemperature;
      console.log(`\n🧮 Average Temperature Calculation:`);
      console.log(`   Expected: ${expectedAvg.toFixed(1)}°C`);
      console.log(`   Actual: ${actualAvg.toFixed(1)}°C`);
      expect(actualAvg).toBeCloseTo(expectedAvg, 1);

      console.log('\n✅ Test PASSED: Weather mapping works correctly!\n');
    });
  });

  /**
   * Test Suite: Activity Rankings
   * 
   * Tests the activity ranking service that calculates suitability scores
   * for different activities based on weather conditions.
   */
  describe('Activity Rankings', () => {
    /**
     * Test: Activity ranking calculation
     * 
     * What it tests:
     * - ActivityRankingService.calculateRankings() method
     * - All 4 activity types are included (Skiing, Surfing, Indoor/Outdoor Sightseeing)
     * - Rankings are sorted by score (descending)
     * - Score ranges (0-10) and recommendation values are valid
     */
    test('should calculate rankings for weather forecast', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🏂 Test: Calculate activity rankings');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityName = 'Cape Town';
      
      console.log(`\n📍 Step 1: Getting weather for "${cityName}"...`);
      const cityLocations = await openMeteoService.searchCities(cityName, 1);
      const cityLocation = cityLocations[0];
      
      const forecasts = await openMeteoService.getWeatherForecast(
        cityLocation.latitude,
        cityLocation.longitude,
        1
      );

      console.log(`\n🏂 Step 2: Calculating activity rankings...`);
      const rankings = activityRankingService.calculateRankings(forecasts[0]);

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: 4 rankings (one for each activity type)`);
      console.log(`   Actual: ${rankings.length} rankings`);
      expect(rankings).toBeDefined();
      expect(rankings.length).toBe(4);

      const activityTypes: ActivityType[] = rankings.map(r => r.activityType);
      const requiredTypes: ActivityType[] = [ActivityType.SKIING, ActivityType.SURFING, ActivityType.INDOOR_SIGHTSEEING, ActivityType.OUTDOOR_SIGHTSEEING];
      
      console.log(`\n📋 Activity Types Check:`);
      requiredTypes.forEach((type: ActivityType) => {
        const found = activityTypes.includes(type);
        console.log(`   ${found ? '✅' : '❌'} ${type}: ${found ? 'Found' : 'Missing'}`);
        expect(activityTypes).toContain(type);
      });

      console.log(`\n📊 Rankings (sorted by score):`);
      rankings.forEach((ranking, index) => {
        const emoji = 
          ranking.activityType === 'SKIING' ? '⛷️' :
          ranking.activityType === 'SURFING' ? '🏄' :
          ranking.activityType === 'INDOOR_SIGHTSEEING' ? '🏛️' :
          '🏞️';
        
        console.log(`   ${index + 1}. ${emoji} ${ranking.activityType}: ${ranking.score.toFixed(1)}/10 - ${ranking.recommendation}`);
        
        expect(ranking.score).toBeGreaterThanOrEqual(0);
        expect(ranking.score).toBeLessThanOrEqual(10);
        expect(ranking.recommendation).toBeDefined();
        expect(ranking.reason).toBeDefined();
      });

      // Verify sorted by score
      for (let i = 0; i < rankings.length - 1; i++) {
        expect(rankings[i].score).toBeGreaterThanOrEqual(rankings[i + 1].score);
      }
      console.log(`   ✅ Rankings are sorted by score (descending)`);

      console.log('\n✅ Test PASSED: Activity rankings calculated correctly!\n');
    });

    /**
     * Test: Recommendation value validation
     * 
     * What it tests:
     * - Recommendation values are valid enum values
     * - All recommendations are one of: 'Excellent', 'Good', 'Fair', 'Poor'
     */
    test('should provide valid recommendations', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('💬 Test: Valid recommendations');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityName = 'London';
      
      console.log(`\n📍 Getting weather for "${cityName}"...`);
      const cityLocations = await openMeteoService.searchCities(cityName, 1);
      const cityLocation = cityLocations[0];
      const forecasts = await openMeteoService.getWeatherForecast(
        cityLocation.latitude,
        cityLocation.longitude,
        1
      );

      console.log(`\n💬 Step 1: Checking recommendation values...`);
      const rankings = activityRankingService.calculateRankings(forecasts[0]);
      const validRecommendations = ['Excellent', 'Good', 'Fair', 'Poor'];
      
      rankings.forEach((ranking, index) => {
        const isValid = validRecommendations.includes(ranking.recommendation);
        console.log(`   ${index + 1}. ${ranking.activityType}: "${ranking.recommendation}" ${isValid ? '✅' : '❌'}`);
        expect(validRecommendations).toContain(ranking.recommendation);
      });

      console.log('\n✅ Test PASSED: All recommendations are valid!\n');
    });
  });

  /**
   * Test Suite: Complete Flow Integration
   * 
   * Tests the end-to-end flow from city selection to final results.
   */
  describe('Complete Flow: City -> Weather -> Rankings', () => {
    /**
     * Test: End-to-end integration test
     * 
     * What it tests:
     * - Complete user flow:
     *   1. Find city in database
     *   2. Get coordinates from Open-Meteo
     *   3. Get weather forecast
     *   4. Map weather to schema
     *   5. Calculate activity rankings
     * - Verifies all components work together correctly
     */
    test('should get weather and rankings for selected city', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🔄 Test: Complete flow (City → Weather → Rankings)');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityRepository = AppDataSource.getRepository(City);
      const cityName = 'Cape Town';

      console.log(`\n📍 Step 1: Finding "${cityName}" in database...`);
      const city = await cityRepository.findOne({
        where: { name: cityName },
      });
      console.log(`   Expected: City object`);
      console.log(`   Actual: ${city ? `Found "${city.name}"` : 'Not found'}`);
      expect(city).toBeDefined();
      expect(city?.name).toBe(cityName);

      console.log(`\n🌍 Step 2: Getting coordinates from OpenMeteo...`);
      const cityLocations = await openMeteoService.searchCities(cityName, 1);
      const cityLocation = cityLocations[0];
      console.log(`   Coordinates: ${cityLocation.latitude}, ${cityLocation.longitude}`);
      expect(cityLocation.latitude).toBeDefined();
      expect(cityLocation.longitude).toBeDefined();

      console.log(`\n🌤️  Step 3: Getting weather forecast...`);
      const forecasts = await openMeteoService.getWeatherForecast(
        cityLocation.latitude,
        cityLocation.longitude,
        7
      );
      console.log(`   Expected: At least 1 day of forecast`);
      console.log(`   Actual: ${forecasts.length} days`);
      expect(forecasts.length).toBeGreaterThan(0);

      const todayForecast = forecasts[0];
      console.log(`   Today's weather: ${todayForecast.maxTemperature.toFixed(1)}°C high, ${todayForecast.precipitation.toFixed(1)}mm rain`);

      console.log(`\n🗺️  Step 4: Mapping weather to schema...`);
      const weather = await mapWeatherForecast(todayForecast);
      console.log(`   Condition: ${weather.condition}`);
      expect(weather.condition).toBeDefined();

      console.log(`\n🏂 Step 5: Calculating activity rankings...`);
      const rankings = activityRankingService.calculateRankings(todayForecast);
      console.log(`   Expected: 4 rankings`);
      console.log(`   Actual: ${rankings.length} rankings`);
      expect(rankings.length).toBe(4);
      
      console.log(`\n📊 Top Recommended Activity:`);
      console.log(`   ${rankings[0].activityType}: ${rankings[0].score.toFixed(1)}/10 - ${rankings[0].recommendation}`);
      console.log(`   Reason: ${rankings[0].reason}`);
      
      expect(rankings[0].score).toBeGreaterThanOrEqual(rankings[3].score);

      console.log('\n✅ Test PASSED: Complete flow works end-to-end!\n');
    });
  });
});

/**
 * Service Tests
 * 
 * Integration tests for core service classes (OpenMeteoService and ActivityRankingService)
 * with various weather scenarios.
 * 
 * What this file tests:
 * - Open-Meteo API service methods (city search, weather forecast)
 * - Activity ranking logic with different weather conditions (cold, warm, rainy)
 * - Service method return types and data structures
 * - Business logic correctness for activity recommendations
 * 
 * Test Type: Integration tests (uses real external API calls)
 */

import 'reflect-metadata';
import { OpenMeteoService } from '../services/OpenMeteoService';
import { ActivityRankingService } from '../services/ActivityRankingService';
import { WeatherForecast } from '../services/OpenMeteoService';
import { ActivityType } from '../schemas/ActivityRankingSchema';

describe('Service Tests', () => {
  let openMeteoService: OpenMeteoService;
  let activityRankingService: ActivityRankingService;

  beforeAll(() => {
    console.log('\n🚀 Initializing services...');
    openMeteoService = new OpenMeteoService();
    activityRankingService = new ActivityRankingService();
    console.log('✅ Services initialized\n');
  });

  /**
   * Test Suite: OpenMeteoService
   * 
   * Tests the Open-Meteo API integration service.
   */
  describe('OpenMeteoService', () => {
    /**
     * Test: City search via Open-Meteo API
     * 
     * What it tests:
     * - OpenMeteoService.searchCities() method
     * - API integration with Open-Meteo geocoding API
     * - Limit parameter functionality
     * - Returned city data structure (name, country, latitude, longitude)
     */
    test('should search for cities', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🔍 Test: City search via OpenMeteo');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const searchQuery = 'Paris';
      const limit = 5;

      console.log(`\n📍 Step 1: Searching for "${searchQuery}" (limit: ${limit})...`);
      const cities = await openMeteoService.searchCities(searchQuery, limit);

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: Array with at least 1 city, max ${limit}`);
      console.log(`   Actual: Array with ${cities.length} cities`);
      expect(cities).toBeDefined();
      expect(Array.isArray(cities)).toBe(true);
      expect(cities.length).toBeGreaterThan(0);
      expect(cities.length).toBeLessThanOrEqual(limit);

      const paris = cities.find(c => c.name.toLowerCase().includes('paris'));
      console.log(`\n🔍 Step 2: Verifying city data structure...`);
      console.log(`   Expected: Find city containing "Paris" with coordinates and country`);
      console.log(`   Actual: ${paris ? `Found "${paris.name}, ${paris.country}"` : 'Not found'}`);
      expect(paris).toBeDefined();
      
      if (paris) {
        console.log(`\n📊 City Details:`);
        console.log(`   Name: ${paris.name}`);
        console.log(`   Country: ${paris.country}`);
        console.log(`   Latitude: ${paris.latitude}`);
        console.log(`   Longitude: ${paris.longitude}`);
      }

      expect(paris?.latitude).toBeDefined();
      expect(paris?.longitude).toBeDefined();
      expect(paris?.country).toBeDefined();

      console.log('\n✅ Test PASSED: City search works correctly!\n');
    });

    /**
     * Test: Weather forecast retrieval via Open-Meteo API
     * 
     * What it tests:
     * - OpenMeteoService.getWeatherForecast() method
     * - API integration with Open-Meteo weather API
     * - Forecast data structure (date, temperatures, precipitation, weather code)
     * - Forecast length matches requested days
     */
    test('should get weather forecast', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🌤️  Test: Weather forecast retrieval');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      // Use Cape Town coordinates
      const latitude = -33.9249;
      const longitude = 18.4241;
      const days = 7;

      console.log(`\n📍 Step 1: Getting ${days}-day forecast for Cape Town...`);
      console.log(`   Coordinates: ${latitude}, ${longitude}`);

      const forecasts = await openMeteoService.getWeatherForecast(
        latitude,
        longitude,
        days
      );

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: Array with 1-${days} forecasts`);
      console.log(`   Actual: Array with ${forecasts.length} forecasts`);
      expect(forecasts).toBeDefined();
      expect(Array.isArray(forecasts)).toBe(true);
      expect(forecasts.length).toBeGreaterThan(0);
      expect(forecasts.length).toBeLessThanOrEqual(days);

      const forecast = forecasts[0];
      console.log(`\n📊 First Forecast:`);
      console.log(`   Date: ${forecast.date}`);
      console.log(`   Max Temp: ${forecast.maxTemperature.toFixed(1)}°C`);
      console.log(`   Min Temp: ${forecast.minTemperature.toFixed(1)}°C`);
      console.log(`   Precipitation: ${forecast.precipitation.toFixed(1)}mm`);
      console.log(`   Weather Code: ${forecast.weatherCode}`);

      console.log(`\n🔍 Step 2: Verifying forecast structure...`);
      const checks = [
        { field: 'date', value: forecast.date, expected: 'defined string' },
        { field: 'maxTemperature', value: forecast.maxTemperature, expected: 'number' },
        { field: 'minTemperature', value: forecast.minTemperature, expected: 'number' },
        { field: 'precipitation', value: forecast.precipitation, expected: 'number' },
        { field: 'weatherCode', value: forecast.weatherCode, expected: 'number' },
      ];

      checks.forEach(({ field, value, expected }) => {
        const actual = typeof value === 'string' ? 'string' : typeof value;
        const passed = value !== undefined && value !== null;
        console.log(`   ${passed ? '✅' : '❌'} ${field}: ${passed ? `Got ${actual}` : 'Missing'}`);
        if (field === 'date') {
          expect(value).toBeDefined();
        } else {
          expect(typeof value).toBe('number');
        }
      });

      console.log('\n✅ Test PASSED: Weather forecast retrieved successfully!\n');
    });
  });

  /**
   * Test Suite: ActivityRankingService
   * 
   * Tests the activity ranking service with various weather scenarios.
   */
  describe('ActivityRankingService', () => {
    /**
     * Test: Ranking logic for cold, snowy weather
     * 
     * What it tests:
     * - ActivityRankingService.calculateRankings() with cold weather
     * - Skiing gets a high score (>5) for cold weather
     * - Rankings are calculated correctly based on temperature and weather code
     */
    test('should calculate rankings for cold weather', () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('❄️  Test: Rankings for cold weather');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const coldWeather: WeatherForecast = {
        date: '2024-01-20',
        maxTemperature: -5,
        minTemperature: -10,
        precipitation: 5,
        weatherCode: 71, // Snow
      };

      console.log(`\n🌡️  Weather Conditions:`);
      console.log(`   Temperature: ${coldWeather.maxTemperature}°C / ${coldWeather.minTemperature}°C`);
      console.log(`   Precipitation: ${coldWeather.precipitation}mm`);
      console.log(`   Condition: Snow (code ${coldWeather.weatherCode})`);

      console.log(`\n🏂 Step 1: Calculating activity rankings...`);
      const rankings = activityRankingService.calculateRankings(coldWeather);

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: 4 rankings`);
      console.log(`   Actual: ${rankings.length} rankings`);
      expect(rankings.length).toBe(4);
      
      const skiing = rankings.find(r => r.activityType === 'SKIING');
      console.log(`\n⛷️  Skiing Score Check:`);
      console.log(`   Expected: Score > 5 (good for cold weather)`);
      console.log(`   Actual: Score = ${skiing?.score.toFixed(1)}/10`);
      expect(skiing).toBeDefined();
      expect(skiing?.score).toBeGreaterThan(5);

      console.log(`\n📊 All Rankings:`);
      rankings.forEach((r, i) => {
        const emoji = 
          r.activityType === 'SKIING' ? '⛷️' :
          r.activityType === 'SURFING' ? '🏄' :
          r.activityType === 'INDOOR_SIGHTSEEING' ? '🏛️' :
          '🏞️';
        console.log(`   ${i + 1}. ${emoji} ${r.activityType}: ${r.score.toFixed(1)}/10 - ${r.recommendation}`);
      });

      console.log('\n✅ Test PASSED: Cold weather rankings correct!\n');
    });

    /**
     * Test: Ranking logic for warm, clear weather
     * 
     * What it tests:
     * - Rankings for warm, sunny conditions
     * - Outdoor Sightseeing gets a high score (>5)
     * - Skiing gets a low score (<5) for warm weather
     */
    test('should calculate rankings for warm weather', () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('☀️  Test: Rankings for warm weather');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const warmWeather: WeatherForecast = {
        date: '2024-01-20',
        maxTemperature: 25,
        minTemperature: 18,
        precipitation: 0,
        weatherCode: 0, // Clear sky
      };

      console.log(`\n🌡️  Weather Conditions:`);
      console.log(`   Temperature: ${warmWeather.maxTemperature}°C / ${warmWeather.minTemperature}°C`);
      console.log(`   Precipitation: ${warmWeather.precipitation}mm`);
      console.log(`   Condition: Clear sky (code ${warmWeather.weatherCode})`);

      console.log(`\n🏂 Step 1: Calculating activity rankings...`);
      const rankings = activityRankingService.calculateRankings(warmWeather);

      expect(rankings.length).toBe(4);

      const outdoor = rankings.find(r => r.activityType === 'OUTDOOR_SIGHTSEEING');
      console.log(`\n🏞️  Outdoor Sightseeing Check:`);
      console.log(`   Expected: Score > 5 (good for warm, clear weather)`);
      console.log(`   Actual: Score = ${outdoor?.score.toFixed(1)}/10`);
      expect(outdoor).toBeDefined();
      expect(outdoor?.score).toBeGreaterThan(5);

      const skiing = rankings.find(r => r.activityType === 'SKIING');
      console.log(`\n⛷️  Skiing Check:`);
      console.log(`   Expected: Score < 5 (poor for warm weather)`);
      console.log(`   Actual: Score = ${skiing?.score.toFixed(1)}/10`);
      expect(skiing).toBeDefined();
      expect(skiing?.score).toBeLessThan(5);

      console.log(`\n📊 All Rankings:`);
      rankings.forEach((r, i) => {
        const emoji = 
          r.activityType === 'SKIING' ? '⛷️' :
          r.activityType === 'SURFING' ? '🏄' :
          r.activityType === 'INDOOR_SIGHTSEEING' ? '🏛️' :
          '🏞️';
        console.log(`   ${i + 1}. ${emoji} ${r.activityType}: ${r.score.toFixed(1)}/10 - ${r.recommendation}`);
      });

      console.log('\n✅ Test PASSED: Warm weather rankings correct!\n');
    });

    /**
     * Test: Ranking logic for rainy weather
     * 
     * What it tests:
     * - Rankings for rainy conditions
     * - Indoor Sightseeing gets a high score (>5)
     * - Outdoor Sightseeing gets a low score (<5) for rainy weather
     */
    test('should calculate rankings for rainy weather', () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🌧️  Test: Rankings for rainy weather');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const rainyWeather: WeatherForecast = {
        date: '2024-01-20',
        maxTemperature: 15,
        minTemperature: 10,
        precipitation: 10,
        weatherCode: 61, // Rain
      };

      console.log(`\n🌡️  Weather Conditions:`);
      console.log(`   Temperature: ${rainyWeather.maxTemperature}°C / ${rainyWeather.minTemperature}°C`);
      console.log(`   Precipitation: ${rainyWeather.precipitation}mm`);
      console.log(`   Condition: Rain (code ${rainyWeather.weatherCode})`);

      console.log(`\n🏂 Step 1: Calculating activity rankings...`);
      const rankings = activityRankingService.calculateRankings(rainyWeather);

      expect(rankings.length).toBe(4);

      const indoor = rankings.find(r => r.activityType === 'INDOOR_SIGHTSEEING');
      console.log(`\n🏛️  Indoor Sightseeing Check:`);
      console.log(`   Expected: Score > 5 (good for rainy weather)`);
      console.log(`   Actual: Score = ${indoor?.score.toFixed(1)}/10`);
      expect(indoor).toBeDefined();
      expect(indoor?.score).toBeGreaterThan(5);

      const outdoor = rankings.find(r => r.activityType === 'OUTDOOR_SIGHTSEEING');
      console.log(`\n🏞️  Outdoor Sightseeing Check:`);
      console.log(`   Expected: Score < 5 (poor for rainy weather)`);
      console.log(`   Actual: Score = ${outdoor?.score.toFixed(1)}/10`);
      expect(outdoor).toBeDefined();
      expect(outdoor?.score).toBeLessThan(5);

      console.log(`\n📊 All Rankings:`);
      rankings.forEach((r, i) => {
        const emoji = 
          r.activityType === 'SKIING' ? '⛷️' :
          r.activityType === 'SURFING' ? '🏄' :
          r.activityType === 'INDOOR_SIGHTSEEING' ? '🏛️' :
          '🏞️';
        console.log(`   ${i + 1}. ${emoji} ${r.activityType}: ${r.score.toFixed(1)}/10 - ${r.recommendation}`);
      });

      console.log('\n✅ Test PASSED: Rainy weather rankings correct!\n');
    });

    /**
     * Test: Ranking sort order
     * 
     * What it tests:
     * - Rankings are always returned in descending order (highest score first)
     * - Sorting logic works correctly
     */
    test('should return rankings sorted by score', () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📊 Test: Rankings sorted by score');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const weather: WeatherForecast = {
        date: '2024-01-20',
        maxTemperature: 20,
        minTemperature: 15,
        precipitation: 0,
        weatherCode: 1,
      };

      console.log(`\n🏂 Calculating rankings...`);
      const rankings = activityRankingService.calculateRankings(weather);

      console.log(`\n📊 Rankings Order:`);
      rankings.forEach((r, i) => {
        const isSorted = i === 0 || rankings[i - 1].score >= r.score;
        const emoji = 
          r.activityType === 'SKIING' ? '⛷️' :
          r.activityType === 'SURFING' ? '🏄' :
          r.activityType === 'INDOOR_SIGHTSEEING' ? '🏛️' :
          '🏞️';
        const prevScore = i > 0 ? `(previous: ${rankings[i - 1].score.toFixed(1)})` : '';
        console.log(`   ${i + 1}. ${emoji} ${r.activityType}: ${r.score.toFixed(1)}/10 ${prevScore} ${isSorted ? '✅' : '❌'}`);
      });

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: Sorted descending (highest score first)`);
      let allSorted = true;
      for (let i = 0; i < rankings.length - 1; i++) {
        const isSorted = rankings[i].score >= rankings[i + 1].score;
        if (!isSorted) allSorted = false;
      }
      console.log(`   Actual: ${allSorted ? '✅ Sorted correctly' : '❌ Not sorted'}`);
      
      for (let i = 0; i < rankings.length - 1; i++) {
        expect(rankings[i].score).toBeGreaterThanOrEqual(rankings[i + 1].score);
      }

      console.log('\n✅ Test PASSED: Rankings are sorted correctly!\n');
    });

    /**
     * Test: All activity types present
     * 
     * What it tests:
     * - All 4 activity types are always included in rankings
     * - Verifies: SKIING, SURFING, INDOOR_SIGHTSEEING, OUTDOOR_SIGHTSEEING are all present
     */
    test('should return all required activity types', () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📋 Test: All required activity types present');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const weather: WeatherForecast = {
        date: '2024-01-20',
        maxTemperature: 15,
        minTemperature: 10,
        precipitation: 2,
        weatherCode: 3,
      };

      console.log(`\n🏂 Calculating rankings...`);
      const rankings = activityRankingService.calculateRankings(weather);

      const activityTypes: ActivityType[] = rankings.map(r => r.activityType);
      const requiredTypes: ActivityType[] = [ActivityType.SKIING, ActivityType.SURFING, ActivityType.INDOOR_SIGHTSEEING, ActivityType.OUTDOOR_SIGHTSEEING];
      
      console.log(`\n✅ Activity Types Check:`);
      requiredTypes.forEach((type: ActivityType) => {
        const found = activityTypes.includes(type);
        const emoji = 
          type === ActivityType.SKIING ? '⛷️' :
          type === ActivityType.SURFING ? '🏄' :
          type === ActivityType.INDOOR_SIGHTSEEING ? '🏛️' :
          '🏞️';
        console.log(`   ${found ? '✅' : '❌'} ${emoji} ${type}`);
        expect(activityTypes).toContain(type);
      });

      console.log(`\n   Expected: 4 activity types`);
      console.log(`   Actual: ${activityTypes.length} activity types`);

      console.log('\n✅ Test PASSED: All required activity types present!\n');
    });
  });
});

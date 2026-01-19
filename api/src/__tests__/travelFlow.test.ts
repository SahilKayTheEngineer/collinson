/**
 * Complete Travel Flow Tests
 * 
 * Integration tests for the complete user journey simulation, including
 * progressive search narrowing and multi-city flows.
 * 
 * What this file tests:
 * - Complete user journey from typing to getting results
 * - Progressive search narrowing as user types more characters
 * - Multiple city flows
 * - Real-world usage scenarios
 * 
 * Test Type: Integration tests (uses real database and external API)
 */

import 'reflect-metadata';
import { AppDataSource } from '../data-source';
import { City } from '../models/City';
import { OpenMeteoService } from '../services/OpenMeteoService';
import { ActivityRankingService } from '../services/ActivityRankingService';
import { ActivityType } from '../schemas/ActivityRankingSchema';

describe('Complete Travel Flow Tests', () => {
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
   * Test Suite: Complete User Journey
   * 
   * Tests the full user experience from initial search to final results.
   */
  describe('Complete User Journey', () => {
    /**
     * Test: End-to-end user journey simulation
     * 
     * What it tests:
     * - Simulates real user interaction:
     *   1. User types "Lo" → searches database
     *   2. User types "Lon" → narrows search results
     *   3. User selects "London" → finds exact city
     *   4. Gets coordinates from Open-Meteo
     *   5. Gets 7-day weather forecast
     *   6. Calculates activity rankings
     * - Verifies progressive narrowing (each step returns fewer or equal results)
     * - Tests complete data flow from database → API → services → results
     */
    test('should handle full flow: type -> search -> select -> weather + rankings', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🔄 Test: Complete user journey simulation');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityRepository = AppDataSource.getRepository(City);

      console.log(`\n👤 Step 1: User types "Lo"...`);
      const query1 = 'Lo';
      const results1 = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query1}%` })
        .limit(5)
        .getMany();

      const cityNames1 = results1.map(c => c.name);
      console.log(`   Found ${results1.length} cities: ${cityNames1.join(', ')}`);
      console.log(`   Expected: At least 1 city`);
      console.log(`   Actual: ${results1.length} cities`);
      expect(results1.length).toBeGreaterThan(0);

      console.log(`\n👤 Step 2: User types "Lon" (narrowing search)...`);
      const query2 = 'Lon';
      const results2 = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query2}%` })
        .limit(5)
        .getMany();

      const cityNames2 = results2.map(c => c.name);
      console.log(`   Found ${results2.length} cities: ${cityNames2.join(', ')}`);
      console.log(`   Expected: At least 1 city (should narrow from Step 1)`);
      console.log(`   Actual: ${results2.length} cities (was ${results1.length})`);
      expect(results2.length).toBeGreaterThan(0);
      expect(results2.length).toBeLessThanOrEqual(results1.length);

      console.log(`\n👤 Step 3: User selects "London"...`);
      const selectedCityName = 'London';
      const selectedCity = await cityRepository.findOne({
        where: { name: selectedCityName },
      });

      console.log(`   Expected: City object "${selectedCityName}"`);
      console.log(`   Actual: ${selectedCity ? `Found "${selectedCity.name}" (ID: ${selectedCity.id})` : 'Not found'}`);
      expect(selectedCity).toBeDefined();
      expect(selectedCity?.name).toBe(selectedCityName);

      console.log(`\n🌍 Step 4: Getting coordinates from OpenMeteo...`);
      const cityLocations = await openMeteoService.searchCities(selectedCityName, 1);
      expect(cityLocations.length).toBeGreaterThan(0);
      
      const cityLocation = cityLocations[0];
      console.log(`   Found: ${cityLocation.name}, ${cityLocation.country}`);
      console.log(`   Coordinates: ${cityLocation.latitude}, ${cityLocation.longitude}`);
      expect(cityLocation.name.toLowerCase()).toContain(selectedCityName.toLowerCase());

      console.log(`\n🌤️  Step 5: Getting 7-day weather forecast...`);
      const forecasts = await openMeteoService.getWeatherForecast(
        cityLocation.latitude,
        cityLocation.longitude,
        7
      );
      console.log(`   Expected: At least 1 day of forecast`);
      console.log(`   Actual: ${forecasts.length} days`);
      expect(forecasts.length).toBeGreaterThan(0);

      const todayForecast = forecasts[0];
      console.log(`   Today's Forecast:`);
      console.log(`      Date: ${todayForecast.date}`);
      console.log(`      High: ${todayForecast.maxTemperature.toFixed(1)}°C`);
      console.log(`      Low: ${todayForecast.minTemperature.toFixed(1)}°C`);
      console.log(`      Precipitation: ${todayForecast.precipitation.toFixed(1)}mm`);
      expect(todayForecast.date).toBeDefined();
      expect(todayForecast.maxTemperature).toBeDefined();
      expect(todayForecast.minTemperature).toBeDefined();

      console.log(`\n🏂 Step 6: Calculating activity rankings...`);
      const rankings = activityRankingService.calculateRankings(todayForecast);
      console.log(`   Expected: 4 rankings (one for each activity type)`);
      console.log(`   Actual: ${rankings.length} rankings`);
      expect(rankings.length).toBe(4);
      
      const activityTypes: ActivityType[] = rankings.map(r => r.activityType);
      const requiredTypes: ActivityType[] = [ActivityType.SKIING, ActivityType.SURFING, ActivityType.INDOOR_SIGHTSEEING, ActivityType.OUTDOOR_SIGHTSEEING];
      console.log(`\n   Activity Types Check:`);
      requiredTypes.forEach((type: ActivityType) => {
        const found = activityTypes.includes(type);
        console.log(`      ${found ? '✅' : '❌'} ${type}`);
        expect(activityTypes).toContain(type);
      });

      console.log(`\n   Rankings (sorted by score):`);
      rankings.forEach((ranking, index) => {
        const emoji = 
          ranking.activityType === 'SKIING' ? '⛷️' :
          ranking.activityType === 'SURFING' ? '🏄' :
          ranking.activityType === 'INDOOR_SIGHTSEEING' ? '🏛️' :
          '🏞️';
        console.log(`      ${index + 1}. ${emoji} ${ranking.activityType}: ${ranking.score.toFixed(1)}/10 - ${ranking.recommendation}`);
      });

      // Verify rankings are sorted by score
      for (let i = 0; i < rankings.length - 1; i++) {
        expect(rankings[i].score).toBeGreaterThanOrEqual(rankings[i + 1].score);
      }
      console.log(`   ✅ Rankings sorted correctly (descending by score)`);

      console.log('\n✅ Test PASSED: Complete user journey works end-to-end!\n');
    });

    /**
     * Test: Progressive search narrowing behavior
     * 
     * What it tests:
     * - Progressive search narrowing: "L" → "Lo" → "Lon"
     * - Verifies each step returns progressively fewer results
     * - Tests that all results match their respective query prefixes
     * - Validates autocomplete/search narrowing logic
     */
    test('should narrow search results as user types more characters', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🔍 Test: Progressive search narrowing');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityRepository = AppDataSource.getRepository(City);

      console.log(`\n🔤 Step 1: Searching for cities starting with "L"...`);
      const query1 = 'L';
      const results1 = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query1}%` })
        .limit(10)
        .getMany();

      console.log(`   Found ${results1.length} cities`);
      const cityNames1 = results1.map(c => c.name).slice(0, 5);
      console.log(`   Examples: ${cityNames1.join(', ')}${results1.length > 5 ? '...' : ''}`);

      console.log(`\n🔤 Step 2: Searching for cities starting with "Lo"...`);
      const query2 = 'Lo';
      const results2 = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query2}%` })
        .limit(10)
        .getMany();

      console.log(`   Found ${results2.length} cities`);
      const cityNames2 = results2.map(c => c.name);
      console.log(`   Cities: ${cityNames2.join(', ')}`);

      console.log(`\n🔤 Step 3: Searching for cities starting with "Lon"...`);
      const query3 = 'Lon';
      const results3 = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query3}%` })
        .limit(10)
        .getMany();

      console.log(`   Found ${results3.length} cities`);
      const cityNames3 = results3.map(c => c.name);
      console.log(`   Cities: ${cityNames3.join(', ')}`);

      console.log(`\n✅ Result Check - Progressive Narrowing:`);
      console.log(`   "L": ${results1.length} cities`);
      console.log(`   "Lo": ${results2.length} cities (should be ≤ ${results1.length})`);
      console.log(`   "Lon": ${results3.length} cities (should be ≤ ${results2.length})`);

      expect(results3.length).toBeLessThanOrEqual(results2.length);
      expect(results2.length).toBeLessThanOrEqual(results1.length);

      console.log(`\n✅ All cities match their queries:`);
      const allMatch1 = results1.every(c => c.name.toLowerCase().startsWith('l'));
      const allMatch2 = results2.every(c => c.name.toLowerCase().startsWith('lo'));
      const allMatch3 = results3.every(c => c.name.toLowerCase().startsWith('lon'));
      console.log(`   "L": ${allMatch1 ? '✅' : '❌'} All cities start with "L"`);
      console.log(`   "Lo": ${allMatch2 ? '✅' : '❌'} All cities start with "Lo"`);
      console.log(`   "Lon": ${allMatch3 ? '✅' : '❌'} All cities start with "Lon"`);
      expect(allMatch1).toBe(true);
      expect(allMatch2).toBe(true);
      expect(allMatch3).toBe(true);

      console.log('\n✅ Test PASSED: Progressive search narrowing works!\n');
    });
  });

  /**
   * Test Suite: Multiple Cities Integration
   * 
   * Tests the system works consistently across different cities.
   */
  describe('Integration: Multiple Cities', () => {
    /**
     * Test: Multi-city flow consistency
     * 
     * What it tests:
     * - Complete flow for multiple cities (Cape Town, London, Paris)
     * - Verifies system works consistently across different cities
     * - Tests database lookup, API calls, weather retrieval, and ranking calculation for each city
     * - Validates system reliability across different data sets
     */
    test('should handle flow for different cities', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🌍 Test: Multiple cities flow');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityNames = ['Cape Town', 'London', 'Paris'];
      const cityRepository = AppDataSource.getRepository(City);

      console.log(`\n📋 Testing flow for ${cityNames.length} cities: ${cityNames.join(', ')}`);

      for (let i = 0; i < cityNames.length; i++) {
        const cityName = cityNames[i];
        console.log(`\n━━━━ ${i + 1}. Testing ${cityName} ━━━━`);

        console.log(`   🔍 Finding city in database...`);
        const city = await cityRepository.findOne({
          where: { name: cityName },
        });

        if (city) {
          console.log(`      ✅ Found: ${city.name} (ID: ${city.id})`);

          console.log(`   🌍 Getting coordinates from OpenMeteo...`);
          const cityLocations = await openMeteoService.searchCities(cityName, 1);
          expect(cityLocations.length).toBeGreaterThan(0);

          const cityLocation = cityLocations[0];
          console.log(`      Coordinates: ${cityLocation.latitude}, ${cityLocation.longitude}`);
          
          console.log(`   🌤️  Getting weather forecast...`);
          const forecasts = await openMeteoService.getWeatherForecast(
            cityLocation.latitude,
            cityLocation.longitude,
            1
          );
          expect(forecasts.length).toBeGreaterThan(0);
          
          const forecast = forecasts[0];
          console.log(`      Today: ${forecast.maxTemperature.toFixed(1)}°C / ${forecast.minTemperature.toFixed(1)}°C, ${forecast.precipitation.toFixed(1)}mm`);

          console.log(`   🏂 Calculating activity rankings...`);
          const rankings = activityRankingService.calculateRankings(forecast);
          expect(rankings.length).toBe(4);
          
          const topActivity = rankings[0];
          console.log(`      Top recommendation: ${topActivity.activityType} (${topActivity.score.toFixed(1)}/10 - ${topActivity.recommendation})`);
        } else {
          console.log(`      ⚠️  City not found in database, skipping...`);
        }
      }

      console.log('\n✅ Test PASSED: Flow works for multiple cities!\n');
    });
  });
});

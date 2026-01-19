import 'reflect-metadata';
import { AppDataSource } from '../data-source';
import { City } from '../models/City';
import { OpenMeteoService } from '../services/OpenMeteoService';
import { ActivityRankingService } from '../services/ActivityRankingService';
import { mapWeatherForecast } from '../helpers/weatherHelpers';

/**
 * Complete Travel Planning Flow Test
 * Simulates the full user journey:
 * 1. User types city name → search DB
 * 2. User selects city → get weather + rankings
 */
async function testCompleteTravelFlow() {
  console.log('🧪 COMPLETE TRAVEL PLANNING FLOW TEST\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  try {
    // Initialize database connection
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    const cityRepository = AppDataSource.getRepository(City);
    const openMeteoService = new OpenMeteoService();
    const activityRankingService = new ActivityRankingService();

    // ──────────────────────────────────────────────────────────────
    // STEP 1: Dynamic City Search (as user types)
    // ──────────────────────────────────────────────────────────────
    console.log('📝 STEP 1: Dynamic City Suggestions\n');
    
    const searchQueries = ['Lo', 'Lon', 'London'];
    
    for (const query of searchQueries) {
      console.log(`   User types: "${query}"`);
      const cities = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query}%` })
        .limit(5)
        .getMany();

      if (cities.length > 0) {
        console.log(`   → Found ${cities.length} cities:`);
        cities.forEach((city, idx) => {
          console.log(`      ${idx + 1}. ${city.name}`);
        });
      } else {
        console.log(`   → No cities found`);
      }
      console.log('');
    }

    // User selects "London"
    const selectedCityName = 'London';
    const selectedCity = await cityRepository.findOne({
      where: { name: selectedCityName },
    });

    if (!selectedCity) {
      throw new Error(`City "${selectedCityName}" not found in database`);
    }

    console.log(`✅ Selected: ${selectedCity.name}\n`);

    // ──────────────────────────────────────────────────────────────
    // STEP 2: Get Weather + Activity Rankings
    // ──────────────────────────────────────────────────────────────
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('📝 STEP 2: Getting Weather & Activity Rankings\n');

    // Get coordinates
    const cityLocations = await openMeteoService.searchCities(selectedCityName, 1);
    const cityLocation = cityLocations[0];

    // Get weather
    const forecasts = await openMeteoService.getWeatherForecast(
      cityLocation.latitude,
      cityLocation.longitude,
      7
    );
    const todayForecast = forecasts[0];
    const weather = await mapWeatherForecast(todayForecast);

    // Get rankings
    const rankings = activityRankingService.calculateRankings(todayForecast);

    // Display results
    console.log(`📍 ${cityLocation.name}, ${cityLocation.country}\n`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🌤️  TODAY\'S WEATHER:\n');
    console.log(`   ${weather.condition}`);
    console.log(`   Temperature: ${weather.minTemperature.toFixed(1)}°C - ${weather.maxTemperature.toFixed(1)}°C`);
    console.log(`   Average: ${weather.averageTemperature.toFixed(1)}°C`);
    console.log(`   Precipitation: ${weather.precipitation.toFixed(1)}mm`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log('🏂 RECOMMENDED ACTIVITIES:\n');
    rankings.forEach((ranking, index) => {
      const activityIcon = 
        ranking.activityType === 'SKIING' ? '⛷️ ' :
        ranking.activityType === 'SURFING' ? '🏄' :
        ranking.activityType === 'INDOOR_SIGHTSEEING' ? '🏛️ ' :
        '🏞️ ';

      console.log(`   ${index + 1}. ${activityIcon} ${ranking.activityType.replace(/_/g, ' ')}`);
      console.log(`      Score: ${ranking.score.toFixed(1)}/10 - ${ranking.recommendation}`);
      console.log(`      ${ranking.reason}\n`);
    });

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('✅ Complete travel flow test passed!\n');

  } catch (error) {
    console.error('\n❌ Test failed:', error instanceof Error ? error.message : error);
    process.exit(1);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

// Run the test
testCompleteTravelFlow();

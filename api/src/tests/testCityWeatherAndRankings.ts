import 'reflect-metadata';
import { AppDataSource } from '../data-source';
import { City } from '../models/City';
import { OpenMeteoService } from '../services/OpenMeteoService';
import { ActivityRankingService } from '../services/ActivityRankingService';
import { mapWeatherForecast } from '../helpers/weatherHelpers';

/**
 * Test 2 & 3: Weather forecast + Activity rankings for a selected city
 * 1. User selects a city from DB
 * 2. Get coordinates from OpenMeteo
 * 3. Get weather forecast
 * 4. Get activity rankings based on weather
 */
async function testCityWeatherAndRankings(cityName: string = 'Cape Town') {
  console.log('🧪 Test 2 & 3: Weather Forecast + Activity Rankings\n');
  console.log(`📍 Selected City: ${cityName}\n`);

  try {
    // Initialize database connection
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    const cityRepository = AppDataSource.getRepository(City);
    const openMeteoService = new OpenMeteoService();
    const activityRankingService = new ActivityRankingService();

    // Step 1: Find city in database
    console.log('Step 1: Searching for city in database...');
    const city = await cityRepository.findOne({
      where: { name: cityName },
    });

    if (!city) {
      throw new Error(`City "${cityName}" not found in database`);
    }

    console.log(`✅ Found in database: ${city.name} (ID: ${city.id})\n`);

    // Step 2: Get coordinates from OpenMeteo (since DB only has name)
    console.log('Step 2: Getting coordinates from OpenMeteo...');
    const cityLocations = await openMeteoService.searchCities(cityName, 1);
    
    if (cityLocations.length === 0) {
      throw new Error(`Could not find coordinates for "${cityName}"`);
    }

    const cityLocation = cityLocations[0];
    console.log(`✅ Coordinates: ${cityLocation.latitude}, ${cityLocation.longitude}`);
    console.log(`   Location: ${cityLocation.name}, ${cityLocation.country}\n`);

    // Step 3: Get weather forecast
    console.log('Step 3: Getting weather forecast...');
    const forecasts = await openMeteoService.getWeatherForecast(
      cityLocation.latitude,
      cityLocation.longitude,
      7
    );

    if (forecasts.length === 0) {
      throw new Error('No weather forecast received');
    }

    console.log(`✅ Received ${forecasts.length} days of forecast data\n`);

    // Step 4: Display weather for today
    const todayForecast = forecasts[0];
    const weatherSchema = await mapWeatherForecast(todayForecast);

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`🌤️  WEATHER FORECAST: ${cityLocation.name}\n`);
    console.log(`   Date: ${weatherSchema.date}`);
    console.log(`   Condition: ${weatherSchema.condition}`);
    console.log(`   High: ${weatherSchema.maxTemperature.toFixed(1)}°C`);
    console.log(`   Low: ${weatherSchema.minTemperature.toFixed(1)}°C`);
    console.log(`   Average: ${weatherSchema.averageTemperature.toFixed(1)}°C`);
    console.log(`   Precipitation: ${weatherSchema.precipitation.toFixed(1)}mm`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Step 5: Get activity rankings
    console.log('Step 4: Calculating activity rankings...');
    const rankings = activityRankingService.calculateRankings(todayForecast);

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🏂 ACTIVITY RANKINGS (Based on Today\'s Weather):\n');

    rankings.forEach((ranking, index) => {
      const emoji = 
        ranking.activityType === 'SKIING' ? '⛷️ ' :
        ranking.activityType === 'SURFING' ? '🏄' :
        ranking.activityType === 'INDOOR_SIGHTSEEING' ? '🏛️ ' :
        '🏞️ ';

      const scoreBar = '█'.repeat(Math.round(ranking.score));
      const recommendationEmoji = 
        ranking.recommendation === 'Excellent' ? '✅' :
        ranking.recommendation === 'Good' ? '👍' :
        ranking.recommendation === 'Fair' ? '⚠️ ' :
        '❌';

      console.log(`   ${index + 1}. ${emoji} ${ranking.activityType}`);
      console.log(`      Score: ${ranking.score.toFixed(1)}/10 ${scoreBar}`);
      console.log(`      ${recommendationEmoji} ${ranking.recommendation}`);
      console.log(`      💡 ${ranking.reason}\n`);
    });

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Display summary
    const bestActivity = rankings[0];
    console.log(`🎯 BEST ACTIVITY TODAY: ${bestActivity.activityType}`);
    console.log(`   Recommendation: ${bestActivity.recommendation}`);
    console.log(`   Reason: ${bestActivity.reason}`);

    console.log('\n✅ Test 2 & 3 passed! Weather and rankings are working.\n');

  } catch (error) {
    console.error('\n❌ Test failed:', error instanceof Error ? error.message : error);
    process.exit(1);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

// Get city name from command line argument or use default
const cityName = process.argv[2] || 'Cape Town';

// Run the test
testCityWeatherAndRankings(cityName);

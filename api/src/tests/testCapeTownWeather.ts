import { OpenMeteoService } from '../services/OpenMeteoService';

/**
 * Basic test to get weather for Cape Town
 * Cape Town coordinates: -33.9249° S, 18.4241° E
 */
async function testCapeTownWeather() {
  console.log('🧪 Testing Cape Town Weather API...\n');

  const openMeteoService = new OpenMeteoService();

  try {
    // Test 1: Search for Cape Town
    console.log('📍 Step 1: Searching for Cape Town...');
    const cities = await openMeteoService.searchCities('Cape Town', 5);
    
    if (cities.length === 0) {
      throw new Error('No cities found for Cape Town');
    }

    const capeTown = cities.find(c => 
      c.name.toLowerCase().includes('cape town') || 
      c.country.toLowerCase().includes('south africa')
    ) || cities[0];

    console.log(`✅ Found: ${capeTown.name}, ${capeTown.country}`);
    console.log(`   Coordinates: ${capeTown.latitude}, ${capeTown.longitude}\n`);

    // Test 2: Get weather forecast
    console.log('🌤️  Step 2: Getting weather forecast...');
    const forecasts = await openMeteoService.getWeatherForecast(
      capeTown.latitude,
      capeTown.longitude,
      7
    );

    if (forecasts.length === 0) {
      throw new Error('No weather forecasts received');
    }

    console.log(`✅ Received ${forecasts.length} days of forecast data\n`);

    // Display weather for first 3 days
    console.log('📊 Weather Forecast (Next 3 Days):\n');
    forecasts.slice(0, 3).forEach((forecast, index) => {
      const date = new Date(forecast.date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      console.log(`   Day ${index + 1}: ${date}`);
      console.log(`   📈 High: ${forecast.maxTemperature.toFixed(1)}°C`);
      console.log(`   📉 Low: ${forecast.minTemperature.toFixed(1)}°C`);
      console.log(`   🌡️  Avg: ${((forecast.maxTemperature + forecast.minTemperature) / 2).toFixed(1)}°C`);
      console.log(`   💧 Precipitation: ${forecast.precipitation.toFixed(1)}mm`);
      console.log(`   🌦️  Weather Code: ${forecast.weatherCode}`);
      console.log('');
    });

    // Test 3: Display first day's weather summary
    const today = forecasts[0];
    console.log('📋 Today\'s Weather Summary:');
    console.log(`   Date: ${today.date}`);
    console.log(`   Temperature Range: ${today.minTemperature.toFixed(1)}°C - ${today.maxTemperature.toFixed(1)}°C`);
    console.log(`   Precipitation: ${today.precipitation.toFixed(1)}mm`);
    console.log(`   Weather Code: ${today.weatherCode}`);

    console.log('\n✅ All tests passed! Weather API is working correctly.\n');

  } catch (error) {
    console.error('\n❌ Test failed:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

// Run the test
testCapeTownWeather();

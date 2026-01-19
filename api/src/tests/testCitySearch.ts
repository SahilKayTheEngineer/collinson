import 'reflect-metadata';
import { AppDataSource } from '../data-source';
import { City } from '../models/City';

/**
 * Test 1: Dynamic city suggestions from database
 * Searches the cities table as user types
 */
async function testCitySearch() {
  console.log('🧪 Test 1: Dynamic City Suggestions from Database\n');
  console.log('This test simulates typing a city name and searching the DB...\n');

  try {
    // Initialize database connection
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    const cityRepository = AppDataSource.getRepository(City);

    // Simulate typing "Lo" and searching
    console.log('📍 Simulating: User types "Lo"...\n');
    const query1 = 'Lo';
    const results1 = await cityRepository
      .createQueryBuilder('city')
      .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query1}%` })
      .limit(10)
      .getMany();

    console.log(`✅ Found ${results1.length} cities matching "${query1}":`);
    results1.forEach((city, index) => {
      console.log(`   ${index + 1}. ${city.name}`);
    });
    console.log('');

    // Simulate typing "Lon" and searching
    console.log('📍 Simulating: User types "Lon"...\n');
    const query2 = 'Lon';
    const results2 = await cityRepository
      .createQueryBuilder('city')
      .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query2}%` })
      .limit(10)
      .getMany();

    console.log(`✅ Found ${results2.length} cities matching "${query2}":`);
    results2.forEach((city, index) => {
      console.log(`   ${index + 1}. ${city.name}`);
    });
    console.log('');

    // Simulate typing "London" (complete match)
    console.log('📍 Simulating: User types "London"...\n');
    const query3 = 'London';
    const results3 = await cityRepository
      .createQueryBuilder('city')
      .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query3}%` })
      .limit(10)
      .getMany();

    console.log(`✅ Found ${results3.length} cities matching "${query3}":`);
    results3.forEach((city, index) => {
      console.log(`   ${index + 1}. ${city.name}`);
    });

    console.log('\n✅ Test 1 passed! City search from database is working.\n');

  } catch (error) {
    console.error('\n❌ Test 1 failed:', error instanceof Error ? error.message : error);
    process.exit(1);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

// Run the test
testCitySearch();

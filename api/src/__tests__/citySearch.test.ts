/**
 * City Search Tests
 * 
 * Integration tests for dynamic city search functionality.
 * 
 * What this file tests:
 * - Database queries for city search using TypeORM
 * - Case-insensitive prefix matching (LIKE queries)
 * - Search result limiting
 * - Edge cases (non-existent cities, empty results)
 * - Progressive search narrowing behavior
 * 
 * Test Type: Integration tests (uses real database connection)
 */

import 'reflect-metadata';
import { AppDataSource } from '../data-source';
import { City } from '../models/City';

describe('City Search Tests', () => {
  beforeAll(async () => {
    console.log('\n🚀 Initializing database connection...');
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    console.log('✅ Database connected\n');
  });

  afterAll(async () => {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });

  /**
   * Test Suite: Dynamic City Suggestions
   * 
   * Tests the core city search functionality that allows users to search
   * for cities as they type, simulating an autocomplete/search feature.
   */
  describe('Dynamic City Suggestions', () => {
    /**
     * Test: Basic prefix search
     * 
     * What it tests:
     * - Searches database for cities starting with "Lo"
     * - Verifies results match the query prefix
     * - Checks that common cities (London, Los Angeles) are found
     * - Validates result count and matching logic
     */
    test('should find cities starting with "Lo"', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📍 Test: Find cities starting with "Lo"');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityRepository = AppDataSource.getRepository(City);
      const query = 'Lo';
      
      console.log(`\n🔍 Step 1: Searching database for cities matching "${query}"...`);
      const results = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query}%` })
        .limit(10)
        .getMany();

      const cityNames = results.map(c => c.name);
      console.log(`   Found ${results.length} cities: ${cityNames.join(', ')}`);

      const expectedMinResults = 1;
      const actualResults = results.length;
      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: At least ${expectedMinResults} city`);
      console.log(`   Actual: ${actualResults} cities found`);
      expect(actualResults).toBeGreaterThan(0);

      const allMatch = results.every(city => city.name.toLowerCase().startsWith(query.toLowerCase()));
      console.log(`\n✅ All cities match prefix "${query}": ${allMatch ? 'Yes' : 'No'}`);
      expect(allMatch).toBe(true);
      
      const hasLondonOrLos = cityNames.some(name => name.toLowerCase().includes('london') || name.toLowerCase().includes('los'));
      console.log(`   Expected: Should find "London" or "Los Angeles"`);
      console.log(`   Actual: ${hasLondonOrLos ? 'Found matching cities' : 'No matching cities'}`);
      expect(hasLondonOrLos).toBe(true);

      console.log('\n✅ Test PASSED: Cities found correctly!\n');
    });

    /**
     * Test: Progressive search narrowing
     * 
     * What it tests:
     * - Searches with more specific prefix "Lon"
     * - Verifies all results match the more specific query
     * - Tests that search narrows results as user types more characters
     */
    test('should find cities starting with "Lon"', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📍 Test: Find cities starting with "Lon"');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityRepository = AppDataSource.getRepository(City);
      const query = 'Lon';
      
      console.log(`\n🔍 Searching database for cities matching "${query}"...`);
      const results = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query}%` })
        .limit(10)
        .getMany();

      const cityNames = results.map(c => c.name);
      console.log(`   Found ${results.length} cities: ${cityNames.join(', ')}`);

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: At least 1 city`);
      console.log(`   Actual: ${results.length} cities`);
      expect(results.length).toBeGreaterThan(0);

      const allMatch = results.every(city => city.name.toLowerCase().startsWith(query.toLowerCase()));
      console.log(`   Expected: All cities should start with "${query}"`);
      console.log(`   Actual: ${allMatch ? 'All match' : 'Some do not match'}`);
      expect(allMatch).toBe(true);

      console.log('\n✅ Test PASSED: Cities found correctly!\n');
    });

    /**
     * Test: Exact city name matching
     * 
     * What it tests:
     * - Searches for exact city name "London"
     * - Verifies the exact city object is returned
     * - Validates city properties (id, name) are correct
     */
    test('should find exact match for "London"', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📍 Test: Find exact match for "London"');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityRepository = AppDataSource.getRepository(City);
      const query = 'London';
      
      console.log(`\n🔍 Searching database for cities matching "${query}"...`);
      const results = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query}%` })
        .limit(10)
        .getMany();

      const cityNames = results.map(c => c.name);
      console.log(`   Found ${results.length} cities: ${cityNames.join(', ')}`);

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: At least 1 result`);
      console.log(`   Actual: ${results.length} results`);
      expect(results.length).toBeGreaterThan(0);

      const london = results.find(city => city.name.toLowerCase() === 'london');
      console.log(`\n🔍 Looking for exact match "London"...`);
      console.log(`   Expected: City with name "London"`);
      console.log(`   Actual: ${london ? `Found "${london.name}" (ID: ${london.id})` : 'Not found'}`);
      expect(london).toBeDefined();
      expect(london?.name).toBe('London');

      console.log('\n✅ Test PASSED: Exact match found!\n');
    });

    /**
     * Test: Case-insensitive search
     * 
     * What it tests:
     * - Searches with lowercase query "london"
     * - Verifies it finds capitalized city name "London"
     * - Tests that search works regardless of input case
     */
    test('should be case-insensitive', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📍 Test: Case-insensitive search');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityRepository = AppDataSource.getRepository(City);
      const query = 'london'; // lowercase
      
      console.log(`\n🔍 Searching with lowercase query: "${query}"...`);
      const results = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query}%` })
        .limit(10)
        .getMany();

      const cityNames = results.map(c => c.name);
      console.log(`   Found ${results.length} cities: ${cityNames.join(', ')}`);

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: At least 1 result (case-insensitive)`);
      console.log(`   Actual: ${results.length} results`);
      expect(results.length).toBeGreaterThan(0);

      const london = results.find(city => city.name === 'London');
      console.log(`   Expected: Find "London" (capitalized)`);
      console.log(`   Actual: ${london ? `Found "${london.name}"` : 'Not found'}`);
      expect(london).toBeDefined();

      console.log('\n✅ Test PASSED: Case-insensitive search works!\n');
    });

    /**
     * Test: Error handling for invalid queries
     * 
     * What it tests:
     * - Searches for a city that doesn't exist
     * - Verifies empty array is returned (not null or error)
     * - Tests graceful handling of no results
     */
    test('should return empty array for non-existent city', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📍 Test: Search for non-existent city');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityRepository = AppDataSource.getRepository(City);
      const query = 'NonExistentCity12345';
      
      console.log(`\n🔍 Searching for non-existent city: "${query}"...`);
      const results = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query}%` })
        .limit(10)
        .getMany();

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: 0 cities (empty array)`);
      console.log(`   Actual: ${results.length} cities`);
      expect(results).toHaveLength(0);

      console.log('\n✅ Test PASSED: Correctly returns empty array!\n');
    });

    /**
     * Test: Query limit functionality
     * 
     * What it tests:
     * - Searches with a limit parameter (e.g., 3 results)
     * - Verifies results don't exceed the specified limit
     * - Tests pagination/limiting behavior
     */
    test('should respect limit parameter', async () => {
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📍 Test: Limit parameter');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const cityRepository = AppDataSource.getRepository(City);
      const query = 'L';
      const limit = 3;
      
      console.log(`\n🔍 Searching with limit of ${limit} for query "${query}"...`);
      const results = await cityRepository
        .createQueryBuilder('city')
        .where('LOWER(city.name) LIKE LOWER(:query)', { query: `${query}%` })
        .limit(limit)
        .getMany();

      const cityNames = results.map(c => c.name);
      console.log(`   Found ${results.length} cities: ${cityNames.join(', ')}`);

      console.log(`\n✅ Result Check:`);
      console.log(`   Expected: At most ${limit} cities`);
      console.log(`   Actual: ${results.length} cities`);
      expect(results.length).toBeLessThanOrEqual(limit);

      console.log('\n✅ Test PASSED: Limit parameter works correctly!\n');
    });
  });
});

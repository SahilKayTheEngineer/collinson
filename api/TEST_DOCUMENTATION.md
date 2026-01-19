# Jest Test Documentation

This document describes all Jest unit tests in the Collinson API test suite. These are **integration tests** that test the full flow of components working together, including real database connections and external API calls.

## Test Files Overview

### 1. `citySearch.test.ts`
**Purpose:** Tests the dynamic city search functionality that queries the database for cities matching user input.

**What it tests:**
- Database queries for city search
- Case-insensitive search functionality
- Partial matching (prefix search)
- Search result limiting
- Edge cases (non-existent cities, empty results)

**Test Suites:**

#### `Dynamic City Suggestions`
- **`should find cities starting with "Lo"`**
  - Tests basic prefix search functionality
  - Verifies results match the query prefix
  - Checks that common cities like "London" or "Los Angeles" are found
  
- **`should find cities starting with "Lon"`**
  - Tests progressive narrowing of search results
  - Verifies all results match the more specific prefix
  
- **`should find exact match for "London"`**
  - Tests exact city name matching
  - Verifies the exact city object is returned with correct properties
  
- **`should be case-insensitive`**
  - Tests that search works regardless of input case
  - Verifies lowercase queries find capitalized city names
  
- **`should return empty array for non-existent city`**
  - Tests error handling for invalid queries
  - Verifies graceful handling when no results are found
  
- **`should respect limit parameter`**
  - Tests that the query limit parameter works correctly
  - Verifies results don't exceed the specified limit

---

### 2. `cityWeatherAndRankings.test.ts`
**Purpose:** Tests the complete flow of selecting a city, retrieving weather forecasts, and calculating activity rankings.

**What it tests:**
- City selection from database
- Weather forecast retrieval from Open-Meteo API
- Weather data mapping to GraphQL schema
- Activity ranking calculations
- Integration of all components

**Test Suites:**

#### `City Selection from Database`
- **`should find city in database`**
  - Tests database lookup for a specific city
  - Verifies city object structure (id, name)
  
- **`should return null for non-existent city`**
  - Tests error handling for cities not in database
  - Verifies null is returned gracefully

#### `Weather Forecast Retrieval`
- **`should get weather forecast for Cape Town`**
  - Tests Open-Meteo API integration for city geocoding
  - Tests weather forecast API call with coordinates
  - Verifies forecast data structure (date, temperatures, precipitation, weather code)
  - Tests 7-day forecast retrieval
  
- **`should map weather forecast correctly`**
  - Tests the `mapWeatherForecast` helper function
  - Verifies all required fields are present in mapped schema
  - Tests average temperature calculation
  - Verifies weather condition mapping from database

#### `Activity Rankings`
- **`should calculate rankings for weather forecast`**
  - Tests `ActivityRankingService.calculateRankings()` method
  - Verifies all 4 activity types are included (Skiing, Surfing, Indoor/Outdoor Sightseeing)
  - Tests that rankings are sorted by score (descending)
  - Verifies score ranges (0-10) and recommendation values
  
- **`should provide valid recommendations`**
  - Tests that recommendation values are valid enum values
  - Verifies recommendations are one of: 'Excellent', 'Good', 'Fair', 'Poor'

#### `Complete Flow: City -> Weather -> Rankings`
- **`should get weather and rankings for selected city`**
  - **Integration test** for the complete user flow:
    1. Find city in database
    2. Get coordinates from Open-Meteo
    3. Get weather forecast
    4. Map weather to schema
    5. Calculate activity rankings
  - Verifies end-to-end functionality

---

### 3. `travelFlow.test.ts`
**Purpose:** Tests the complete user journey simulation, including progressive search narrowing and multi-city flows.

**What it tests:**
- Complete user journey from typing to getting results
- Progressive search narrowing as user types more characters
- Multiple city flows
- Real-world usage scenarios

**Test Suites:**

#### `Complete User Journey`
- **`should handle full flow: type -> search -> select -> weather + rankings`**
  - **End-to-end integration test** simulating a real user:
    1. User types "Lo" → searches database
    2. User types "Lon" → narrows search results
    3. User selects "London" → finds exact city
    4. Gets coordinates from Open-Meteo
    5. Gets 7-day weather forecast
    6. Calculates activity rankings
  - Verifies progressive narrowing (each step returns fewer or equal results)
  - Tests complete data flow from database → API → services → results
  
- **`should narrow search results as user types more characters`**
  - Tests progressive search narrowing behavior
  - Verifies that "L" → "Lo" → "Lon" returns progressively fewer results
  - Tests that all results match their respective query prefixes

#### `Integration: Multiple Cities`
- **`should handle flow for different cities`**
  - Tests the complete flow for multiple cities (Cape Town, London, Paris)
  - Verifies the system works consistently across different cities
  - Tests database lookup, API calls, weather retrieval, and ranking calculation for each city

---

### 4. `services.test.ts`
**Purpose:** Tests the core service classes (`OpenMeteoService` and `ActivityRankingService`) in isolation with various weather scenarios.

**What it tests:**
- Open-Meteo API service methods
- Activity ranking logic with different weather conditions
- Service method return types and data structures
- Business logic correctness

**Test Suites:**

#### `OpenMeteoService`
- **`should search for cities`**
  - Tests `OpenMeteoService.searchCities()` method
  - Verifies API integration with Open-Meteo geocoding API
  - Tests limit parameter functionality
  - Verifies returned city data structure (name, country, latitude, longitude)
  
- **`should get weather forecast`**
  - Tests `OpenMeteoService.getWeatherForecast()` method
  - Verifies API integration with Open-Meteo weather API
  - Tests forecast data structure (date, temperatures, precipitation, weather code)
  - Verifies forecast length matches requested days

#### `ActivityRankingService`
- **`should calculate rankings for cold weather`**
  - Tests ranking logic for cold, snowy weather conditions
  - Verifies Skiing gets a high score (>5) for cold weather
  - Tests that rankings are calculated correctly based on temperature and weather code
  
- **`should calculate rankings for warm weather`**
  - Tests ranking logic for warm, clear weather
  - Verifies Outdoor Sightseeing gets a high score (>5)
  - Verifies Skiing gets a low score (<5) for warm weather
  
- **`should calculate rankings for rainy weather`**
  - Tests ranking logic for rainy conditions
  - Verifies Indoor Sightseeing gets a high score (>5)
  - Verifies Outdoor Sightseeing gets a low score (<5) for rainy weather
  
- **`should return rankings sorted by score`**
  - Tests that rankings are always returned in descending order (highest score first)
  - Verifies sorting logic works correctly
  
- **`should return all required activity types`**
  - Tests that all 4 activity types are always included in rankings
  - Verifies: SKIING, SURFING, INDOOR_SIGHTSEEING, OUTDOOR_SIGHTSEEING are all present

---

## Test Characteristics

### Integration Tests
All tests in this suite are **integration tests** because they:
- Use real database connections (`AppDataSource`)
- Make real API calls to Open-Meteo (not mocked)
- Test multiple components working together
- Verify end-to-end functionality

### Test Structure
Each test follows a consistent pattern:
1. **Setup:** Initialize services and database connections
2. **Execution:** Perform the action being tested
3. **Verification:** Check expected vs actual results with explicit logging
4. **Cleanup:** Close database connections

### Logging
Tests include extensive console logging with:
- Emojis for visual clarity
- Expected vs Actual comparisons
- Step-by-step progress indicators
- Clear pass/fail indicators

---

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- citySearch.test.ts
```

---

## Test Coverage

These tests cover:
- ✅ Database queries and city search
- ✅ External API integration (Open-Meteo)
- ✅ Weather data mapping and transformation
- ✅ Activity ranking business logic
- ✅ Complete user journey flows
- ✅ Error handling and edge cases
- ✅ Data validation and type checking

---

## Dependencies

Tests require:
- PostgreSQL database running (via Docker)
- Open-Meteo API accessible
- Database seeded with cities (via migrations)
- Database seeded with weather code conditions (via migrations)

---
If you want quick, tests to tinker with the functions on a more granular level i have set up CLI tests for testing as we develop below find the 
instructions there


## CLI Integration Tests

If you want quick, granular tests to tinker with functions during development, we have set up CLI tests. These are manual integration tests that you can run individually to test specific functionality.

### Overview

CLI tests are located in `src/tests/` and can be run directly using npm scripts. They provide:
- ✅ Quick feedback during development
- ✅ Granular testing of individual functions
- ✅ Real API calls and database queries
- ✅ Detailed console output for debugging
- ✅ Easy to modify and experiment with

### Available CLI Tests

#### 1. `testCapeTownWeather.ts`
**Purpose:** Basic test to verify Open-Meteo API integration for weather data.

**What it tests:**
- City search via Open-Meteo geocoding API
- Weather forecast retrieval for Cape Town
- Display of weather data (temperatures, precipitation, weather codes)

**Run:**
```bash
npm run test:weather
```

**What it does:**
1. Searches for "Cape Town" using Open-Meteo geocoding API
2. Gets coordinates for Cape Town
3. Retrieves 7-day weather forecast
4. Displays weather data for the first 3 days

---

#### 2. `testCitySearch.ts`
**Purpose:** Test dynamic city search functionality from the database.

**What it tests:**
- Database queries for city search
- Progressive search narrowing as user types
- Case-insensitive search
- Search result limiting

**Run:**
```bash
npm run test:city-search
```

**What it does:**
1. Simulates user typing "Lo" → searches database
2. Simulates user typing "Lon" → narrows search
3. Simulates user typing "London" → further narrows search
4. Displays search results at each step

**Example Output:**
```
📍 Simulating: User types "Lo"...
✅ Found 5 cities matching "Lo": London, Los Angeles, ...

📍 Simulating: User types "Lon"...
✅ Found 2 cities matching "Lon": London, Long Beach
```

---

#### 3. `testCityWeatherAndRankings.ts`
**Purpose:** Test weather forecast retrieval and activity ranking calculation for a selected city.

**What it tests:**
- City selection from database
- Weather forecast retrieval from Open-Meteo
- Weather data mapping to schema
- Activity ranking calculations

**Run:**
```bash
npm run test:city-weather
```

**What it does:**
1. Finds a city in the database (default: "Cape Town")
2. Gets coordinates from Open-Meteo API
3. Retrieves 7-day weather forecast
4. Maps weather to GraphQL schema
5. Calculates activity rankings based on weather
6. Displays weather data and rankings

**Customization:**
You can modify the `cityName` parameter in the file to test different cities:
```typescript
await testCityWeatherAndRankings('London'); // Test with London
```

---

#### 4. `testCompleteTravelFlow.ts`
**Purpose:** Test the complete user journey from city search to final results.

**What it tests:**
- Complete end-to-end flow
- Progressive city search
- Weather retrieval
- Activity rankings
- Integration of all components

**Run:**
```bash
npm run test:travel-flow
```

**What it does:**
1. **Step 1:** User types "Lo" → searches database
2. **Step 2:** User types "Lon" → narrows search results
3. **Step 3:** User selects "London" → finds exact city
4. **Step 4:** Gets coordinates from Open-Meteo
5. **Step 5:** Gets 7-day weather forecast
6. **Step 6:** Maps weather to schema
7. **Step 7:** Calculates activity rankings
8. Displays complete results

**Example Output:**
```
👤 Step 1: User types "Lo"...
   Found 5 cities: London, Los Angeles, ...

👤 Step 2: User types "Lon"...
   Found 2 cities: London, Long Beach

👤 Step 3: User selects "London"...
   ✅ Found: London (ID: ...)

🌍 Step 4: Getting coordinates...
   Coordinates: 51.5074, -0.1278

🌤️  Step 5: Getting weather forecast...
   Today: 15°C / 8°C, 2.5mm rain

🏂 Step 6: Calculating rankings...
   Top recommendation: INDOOR_SIGHTSEEING (8.5/10 - Excellent)
```

---

### Running CLI Tests

**From project root:**
```bash
# Test weather API
npm run test:weather

# Test city search
npm run test:city-search

# Test weather + rankings
npm run test:city-weather

# Test complete flow
npm run test:travel-flow
```

**From Docker container:**
```bash
docker exec -it collinson-api sh
npm run test:weather
npm run test:city-search
npm run test:city-weather
npm run test:travel-flow
```

---

### Customizing CLI Tests

CLI tests are easy to modify for experimentation:

1. **Change test city:**
   ```typescript
   // In testCityWeatherAndRankings.ts
   await testCityWeatherAndRankings('Paris');
   ```

2. **Modify search queries:**
   ```typescript
   // In testCitySearch.ts
   const query1 = 'New'; // Instead of 'Lo'
   ```

3. **Change forecast days:**
   ```typescript
   // In testCapeTownWeather.ts
   const forecasts = await openMeteoService.getWeatherForecast(
     capeTown.latitude,
     capeTown.longitude,
     14 // Instead of 7
   );
   ```

4. **Add custom logging:**
   ```typescript
   console.log('🔍 Custom debug:', someVariable);
   ```

---

### When to Use CLI Tests

**Use CLI tests when:**
- ✅ Developing new features and need quick feedback
- ✅ Debugging specific functions or API calls
- ✅ Experimenting with different inputs/parameters
- ✅ Testing edge cases manually
- ✅ Verifying API responses during development

**Use Jest tests when:**
- ✅ Writing automated test suites
- ✅ Running CI/CD pipelines
- ✅ Need test coverage reports
- ✅ Want reproducible test results

---

### CLI Test Files Location

All CLI tests are located in `src/tests/`:
- `testCapeTownWeather.ts` - Basic weather API test
- `testCitySearch.ts` - City search functionality
- `testCityWeatherAndRankings.ts` - Weather + rankings
- `testCompleteTravelFlow.ts` - Complete flow test

These files can be modified directly for experimentation and development purposes.

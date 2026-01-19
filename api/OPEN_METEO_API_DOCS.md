# Open-Meteo API Documentation

This document describes how the Collinson API integrates with the [Open-Meteo API](https://open-meteo.com/) for geocoding and weather forecast data.

## Overview

The Open-Meteo API is a free, open-source weather API that provides:
- **Geocoding API**: Search for cities and get coordinates
- **Weather Forecast API**: Get weather forecasts for specific coordinates

**No API key required** - The API is free and open to use.

---

## API Endpoints Used

### 1. Geocoding API - City Search

**Endpoint:** `https://geocoding-api.open-meteo.com/v1/search`

**Purpose:** Search for cities by name and retrieve their coordinates, country, and region information.

**Implementation Location:** `src/services/OpenMeteoService.ts` → `searchCities()`

#### Request Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` | string | Yes | - | City name (partial or complete) |
| `count` | number | No | 10 | Maximum number of results to return |
| `language` | string | No | 'en' | Language for results (we use 'en') |
| `format` | string | No | 'json' | Response format (we use 'json') |

#### Example Request

```typescript
// Our implementation
const response = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
  params: {
    name: 'Cape Town',
    count: 10,
    language: 'en',
    format: 'json',
  },
});
```

**Example URL:**
```
https://geocoding-api.open-meteo.com/v1/search?name=Cape%20Town&count=10&language=en&format=json
```

#### Response Structure

```json
{
  "results": [
    {
      "id": 3369157,
      "name": "Cape Town",
      "latitude": -33.9249,
      "longitude": 18.4241,
      "country": "South Africa",
      "admin1": "Western Cape"
    }
  ]
}
```

#### Our Data Transformation

We map the API response to our `CityLocation` interface:

```typescript
export interface CityLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  region?: string; // Maps from admin1
}
```

**Transformation Code:**
```typescript
return response.data.results.map((result) => ({
  id: result.id,
  name: result.name,
  latitude: result.latitude,
  longitude: result.longitude,
  country: result.country,
  region: result.admin1, // admin1 becomes region
}));
```

#### Usage Example

```typescript
const openMeteoService = new OpenMeteoService();

// Search for cities
const cities = await openMeteoService.searchCities('London', 5);
// Returns: Array of CityLocation objects matching "London"

console.log(cities[0]);
// {
//   id: 2643743,
//   name: "London",
//   latitude: 51.5085,
//   longitude: -0.1257,
//   country: "United Kingdom",
//   region: "England"
// }
```

---

### 2. Weather Forecast API

**Endpoint:** `https://api.open-meteo.com/v1/forecast`

**Purpose:** Get weather forecasts for specific coordinates (latitude/longitude).

**Implementation Location:** `src/services/OpenMeteoService.ts` → `getWeatherForecast()`

#### Request Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `latitude` | number | Yes | - | Latitude coordinate |
| `longitude` | number | Yes | - | Longitude coordinate |
| `daily` | string | No | - | Comma-separated list of daily variables |
| `forecast_days` | number | No | 7 | Number of days to forecast (1-16) |
| `timezone` | string | No | 'auto' | Timezone (we use 'auto' for automatic detection) |

**Daily Variables We Request:**
- `temperature_2m_max` - Maximum daily temperature at 2 meters
- `temperature_2m_min` - Minimum daily temperature at 2 meters
- `precipitation_sum` - Total daily precipitation
- `weathercode` - WMO weather code (0-99)

#### Example Request

```typescript
// Our implementation
const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
  params: {
    latitude: -33.9249,
    longitude: 18.4241,
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode',
    forecast_days: 7,
    timezone: 'auto',
  },
});
```

**Example URL:**
```
https://api.open-meteo.com/v1/forecast?latitude=-33.9249&longitude=18.4241&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&forecast_days=7&timezone=auto
```

#### Response Structure

```json
{
  "latitude": -33.9249,
  "longitude": 18.4241,
  "daily": {
    "time": ["2024-01-20", "2024-01-21", "2024-01-22", ...],
    "temperature_2m_max": [25.3, 26.1, 24.8, ...],
    "temperature_2m_min": [18.2, 19.1, 17.9, ...],
    "precipitation_sum": [0.0, 2.5, 0.0, ...],
    "weathercode": [0, 61, 1, ...]
  }
}
```

**Note:** The API returns arrays where each index corresponds to a day. For example:
- `time[0]` = date for day 1
- `temperature_2m_max[0]` = max temperature for day 1
- `precipitation_sum[0]` = precipitation for day 1
- `weathercode[0]` = weather code for day 1

#### Our Data Transformation

We transform the array-based response into an array of `WeatherForecast` objects:

```typescript
export interface WeatherForecast {
  date: string;
  maxTemperature: number;
  minTemperature: number;
  precipitation: number;
  weatherCode: number;
}
```

**Transformation Code:**
```typescript
const forecasts: WeatherForecast[] = [];
const { daily } = response.data;

for (let i = 0; i < daily.time.length; i++) {
  forecasts.push({
    date: daily.time[i],
    maxTemperature: daily.temperature_2m_max[i],
    minTemperature: daily.temperature_2m_min[i],
    precipitation: daily.precipitation_sum[i],
    weatherCode: daily.weathercode[i],
  });
}

return forecasts;
```

#### Usage Example

```typescript
const openMeteoService = new OpenMeteoService();

// Get 7-day forecast for Cape Town
const forecasts = await openMeteoService.getWeatherForecast(
  -33.9249,  // latitude
  18.4241,   // longitude
  7          // days
);

console.log(forecasts[0]);
// {
//   date: "2024-01-20",
//   maxTemperature: 25.3,
//   minTemperature: 18.2,
//   precipitation: 0.0,
//   weatherCode: 0
// }
```

---

## Weather Code Reference

The `weathercode` field uses WMO (World Meteorological Organization) weather codes:

| Code | Condition | Category |
|------|-----------|----------|
| 0 | Clear sky | clear |
| 1 | Mainly clear | clouds |
| 2 | Partly cloudy | clouds |
| 3 | Overcast | clouds |
| 45 | Foggy | fog |
| 48 | Depositing rime fog | fog |
| 51-57 | Drizzle | drizzle |
| 61-67 | Rain | rain |
| 71-77 | Snow fall | snow |
| 80-82 | Rain showers | showers |
| 85-86 | Snow showers | snow_showers |
| 95 | Thunderstorm | thunderstorm |
| 96-99 | Thunderstorm with hail | thunderstorm |

**Note:** We store these codes in our `weather_code_conditions` database table and map them to human-readable conditions using the `getWeatherCondition()` helper function.

---

## Complete Flow Example

Here's how we use both APIs together in our application:

```typescript
const openMeteoService = new OpenMeteoService();

// Step 1: Search for city (Geocoding API)
const cities = await openMeteoService.searchCities('Cape Town', 1);
const city = cities[0];

// Step 2: Get weather forecast (Weather Forecast API)
const forecasts = await openMeteoService.getWeatherForecast(
  city.latitude,
  city.longitude,
  7
);

// Step 3: Use forecast data for activity rankings
const todayForecast = forecasts[0];
console.log(`Today's weather in ${city.name}:`);
console.log(`  High: ${todayForecast.maxTemperature}°C`);
console.log(`  Low: ${todayForecast.minTemperature}°C`);
console.log(`  Precipitation: ${todayForecast.precipitation}mm`);
console.log(`  Weather Code: ${todayForecast.weatherCode}`);
```

---

## Error Handling

Both methods include error handling:

```typescript
try {
  // API call
} catch (error) {
  console.error('Error fetching data:', error);
  throw new Error('Failed to fetch data');
}
```

**Error Scenarios:**
- Network failures
- Invalid coordinates
- API rate limiting (rare, as Open-Meteo is generous with limits)
- Invalid city names

---

## Integration Points

### 1. TravelResolver (`src/resolvers/TravelResolver.ts`)

Uses `OpenMeteoService` for:
- `searchCities()` - In `searchCities` GraphQL query
- `getWeatherForecast()` - In `getWeatherForecast` and `getWeatherWithRankings` queries

### 2. ActivityRankingService (`src/services/ActivityRankingService.ts`)

Uses `WeatherForecast` interface (from OpenMeteoService) to calculate activity rankings based on:
- Temperature (max/min/average)
- Precipitation
- Weather code

### 3. Weather Helpers (`src/helpers/weatherHelpers.ts`)

- `mapWeatherForecast()` - Maps `WeatherForecast` to `WeatherSchema` (GraphQL)
- `getWeatherCondition()` - Maps weather code to human-readable condition from database

---

## API Rate Limits

Open-Meteo API has **very generous rate limits**:
- No authentication required
- No strict rate limits (reasonable use expected)
- Free for commercial and non-commercial use

**Best Practice:** We don't implement rate limiting in our code, but we handle errors gracefully.

---

## References

- **Open-Meteo Official Docs:** https://open-meteo.com/en/docs
- **Geocoding API Docs:** https://open-meteo.com/en/docs/geocoding-api
- **Weather Forecast API Docs:** https://open-meteo.com/en/docs
- **WMO Weather Codes:** https://www.nodc.noaa.gov/archive/arc0021/0002199/1.1/data/0-data/HTML/WMO-CODE/WMO4677.HTM

---

## Service Implementation

**File:** `src/services/OpenMeteoService.ts`

**Class:** `OpenMeteoService`

**Methods:**
1. `searchCities(query: string, limit?: number): Promise<CityLocation[]>`
2. `getWeatherForecast(latitude: number, longitude: number, days?: number): Promise<WeatherForecast[]>`

Both methods are async and return Promises, making them suitable for use in GraphQL resolvers and other async contexts.

# Collinson API

A TypeScript Node.js GraphQL API for travel planning with Docker support. Provides dynamic city search, weather forecasts, and activity rankings based on weather conditions.

## Features

- 🗺️ **Dynamic City Search** - Search cities from database with partial matching
- 🌤️ **Weather Forecasts** - 7-day weather forecasts via Open-Meteo API
- 🏂 **Activity Rankings** - Intelligent activity recommendations (Skiing, Surfing, Indoor/Outdoor Sightseeing)
- 📊 **GraphQL API** - Type-safe GraphQL API with TypeGraphQL
- 🐳 **Docker Support** - Full Docker and Docker Compose setup
- 🧪 **Comprehensive Testing** - Jest unit tests and CLI integration tests
- 🗄️ **TypeORM** - Database migrations and schema management

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- PostgreSQL (managed via Docker Compose)

## Getting Started

### Using Docker Compose (Recommended)

1. Make sure the `api-collinson` network exists:
   ```bash
   docker network create api-collinson
   ```

2. Build and start the services:
   ```bash
   docker-compose up --build
   ```

3. The API will be available at `http://localhost:3000`
   - GraphQL Playground: `http://localhost:3000/graphql`
   - Health Check: `http://localhost:3000/health`

4. Run database migrations (first time setup):
   ```bash
   docker exec -it collinson-api sh
   npm run migration:run
   ```

### Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables (create `.env` file) If using the same dockerised system i am running find the env vars in the docker-compose.yml file
   ```bash
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=api_user
   DB_PASSWORD=api_password
   DB_NAME=collinson_db
   PORT=3000
   NODE_ENV=development
   ```

3. Start PostgreSQL (if not using Docker):
   ```bash
   docker-compose up postgres
   ```

4. Run migrations:
   ```bash
   npm run migration:run
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

## Available Scripts

### Development
- `npm run dev` - Start development server with hot reload (tsx watch)
- `npm run build` - Build TypeScript to JavaScript
- `npm run start` - Start production server (requires build first)
- `npm run lint` - Run ESLint

### Database Migrations
- `npm run migration:generate -- src/migrations/MigrationName` - Generate migration from entity changes
- `npm run migration:create -- src/migrations/MigrationName` - Create empty migration file
- `npm run migration:run` - Run all pending migrations
- `npm run migration:revert` - Revert the last executed migration
- `npm run migration:show` - Show migration status

### Testing
- `npm test` - Run Jest unit tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report

### CLI Tests (Integration Tests)
- `npm run test:weather` - Test weather API for Cape Town
- `npm run test:city-search` - Test city search functionality
- `npm run test:city-weather` - Test city weather and rankings
- `npm run test:travel-flow` - Test complete travel planning flow

## Environment Variables

The following environment variables can be configured:

### Database Configuration
- `DB_HOST` - Database host (default: `postgres` in Docker, `localhost` locally)
- `DB_PORT` - Database port (default: `5432`)
- `DB_USER` - Database user (default: `api_user`)
- `DB_PASSWORD` - Database password (default: `api_password`)
- `DB_NAME` - Database name (default: `collinson_db`)

### Open-Meteo API Configuration (Optional)
- `OPEN_METEO_GEOCODING_API_URL` - Geocoding API URL (default: `https://geocoding-api.open-meteo.com/v1/search`)
- `OPEN_METEO_WEATHER_API_URL` - Weather API URL (default: `https://api.open-meteo.com/v1/forecast`)

### Server Configuration
- `PORT` - Server port (default: `3000`)
- `NODE_ENV` - Environment mode (`development` or `production`)

**Note:** Environment variables are configured in `docker-compose.yml` for Docker deployments. For local development, create a `.env` file in the root directory.

## TypeORM Setup

### Schema Synchronization vs Migrations

**Schema Synchronization (`synchronize: true`)**
- Automatically syncs database schema with entities when the app starts
- **No CLI command needed** - happens automatically on startup when `NODE_ENV !== 'production'`
- Enabled only in development mode (see `src/data-source.ts`)
- ⚠️ **Warning**: Never use in production! Can cause data loss
- To use: Just start your app - schema sync happens automatically if enabled

**Migrations (Recommended for Production)**
- Version-controlled database changes
- Safe for production environments
- Allows rollbacks and team collaboration
- Requires running migration commands manually

### Working with Migrations

**From inside the Docker container:**
```bash
docker exec -it collinson-api sh
npm run migration:run      # Run all pending migrations
npm run migration:show     # Check migration status
npm run migration:revert   # Revert last migration
```

**From outside (local development):**
```bash
npm run migration:generate -- src/migrations/MigrationName
npm run migration:create -- src/migrations/MigrationName
npm run migration:run
npm run migration:revert
npm run migration:show
```

**Important:** After adding new migrations, rebuild the Docker image:
```bash
docker-compose down
docker-compose build
docker-compose up
```

### Existing Migrations

- `1768742794493-SeedCities.ts` - Seeds 50 cities into the database
- `1768742824588-SeedWeatherCodeConditions.ts` - Seeds WMO weather codes and conditions

## Project Structure

The project uses a **separated architecture** for scalability:

```
src/
  models/              # TypeORM entities (pure database models)
    Activity.ts
    City.ts
    WeatherCodeCondition.ts
  schemas/             # GraphQL types (API representations)
    ActivitySchema.ts
    ActivityRankingSchema.ts
    CitySchema.ts
    WeatherSchema.ts
  inputs/              # GraphQL input types (mutations)
    CreateActivityInput.ts
    UpdateActivityInput.ts
  resolvers/           # GraphQL resolvers (business logic)
    ActivityResolver.ts
    TravelResolver.ts
  services/            # Business logic services
    OpenMeteoService.ts
    ActivityRankingService.ts
  helpers/             # Utility functions
    cityHelpers.ts
    validationHelpers.ts
    weatherHelpers.ts
  migrations/          # TypeORM migrations
  __tests__/           # Jest unit tests
  tests/               # CLI integration tests
```

**Benefits:**
- ✅ Clear separation between database and API layers
- ✅ Can hide internal fields from API
- ✅ Models can be reused without GraphQL
- ✅ Better scalability and maintainability
- ✅ Easy to test individual components

## API Endpoints

- `GET /` - Root endpoint
- `GET /health` - Health check endpoint
- `POST /graphql` - GraphQL endpoint (queries and mutations)

## GraphQL API

The API uses GraphQL with TypeGraphQL for type-safe schemas and resolvers.

### GraphQL Endpoint

- **URL**: `http://localhost:3000/graphql`
- **GraphQL Playground**: Available in development mode at the same URL

### Activity Management

The `Activity` entity provides CRUD operations:

**Queries:**
- `activities` - Get all activities (ordered by creation date)
- `activity(id: ID!)` - Get a single activity by ID

**Mutations:** (the idea here was to have activities be in db and dynamic however for the project i kept the 4 activities coded in)
- `createActivity(name: String!, description: String, status: String)` - Create a new activity
- `updateActivity(id: ID!, name: String, description: String, status: String)` - Update an activity
- `deleteActivity(id: ID!)` - Delete an activity

**Example Queries:**

```graphql
# Get all activities
query {
  activities {
    id
    name
    description
    status
    createdAt
    updatedAt
  }
}

# Create activity
mutation {
  createActivity(
    name: "New Activity"
    description: "Activity description"
    status: "active"
  ) {
    id
    name
    description
    status
    createdAt
  }
}
```

## Travel Planning GraphQL API

The API provides comprehensive travel planning features using Open-Meteo for weather and geocoding data.

### City Search Query

Search for cities from the database (supports partial matching, case-insensitive):

```graphql
query {
  searchCities(query: "Paris", limit: 10) {
    id
    name
    latitude
    longitude
    country
    region
    fullName
  }
}
```

### Weather Forecast Query

Get weather forecast for coordinates:

```graphql
query {
  getWeatherForecast(latitude: 48.8566, longitude: 2.3522, days: 7) {
    date
    maxTemperature
    minTemperature
    precipitation
    weatherCode
    condition
    averageTemperature
  }
}
```

### Activity Rankings Query

Get activity rankings based on weather conditions:

```graphql
query {
  getActivityRankings(latitude: 48.8566, longitude: 2.3522) {
    activityType
    score
    recommendation
    reason
  }
}
```

### Combined Weather and Rankings Query

Get weather forecast and activity rankings in a single query:

```graphql
query {
  getWeatherWithRankings(latitude: 48.8566, longitude: 2.3522, days: 7) {
    weather {
      date
      maxTemperature
      minTemperature
      precipitation
      condition
      averageTemperature
    }
    rankings {
      activityType
      score
      recommendation
      reason
    }
  }
}
```

### Complete Travel Planning Example

Full workflow - search, weather, and rankings:

```graphql
query {
  # Step 1: Search for cities
  cities: searchCities(query: "London", limit: 5) {
    id
    name
    latitude
    longitude
    country
    fullName
  }
  
  # Step 2: Get weather (using coordinates from search)
  weather: getWeatherForecast(latitude: 51.5074, longitude: -0.1278, days: 3) {
    date
    maxTemperature
    minTemperature
    precipitation
    condition
    averageTemperature
  }
  
  # Step 3: Get activity rankings
  rankings: getActivityRankings(latitude: 51.5074, longitude: -0.1278) {
    activityType
    score
    recommendation
    reason
  }
}
```

### Supported Activity Types

The API ranks four activity types based on weather conditions:

- **SKIING** ⛷️ - Best in cold conditions (< 5°C) with precipitation (snow)
- **SURFING** 🏄 - Best in warm weather (15-30°C) with clear conditions
- **INDOOR_SIGHTSEEING** 🏛️ - Ideal when weather is poor (rain, extreme cold/heat)
- **OUTDOOR_SIGHTSEEING** 🏞️ - Best in pleasant weather (10-25°C, clear, no precipitation)

**Ranking Details:**
- Scores range from 0-10 (10 = best conditions)
- Rankings are sorted by score (best first)
- Each ranking includes a recommendation ("Excellent", "Good", "Fair", "Poor")
- Each ranking includes a reason explaining the score

## Testing

### Jest Unit Tests

Comprehensive unit tests for all major functionality:

```bash
npm test                 # Run all tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
```

**Test Files:**
- `src/__tests__/citySearch.test.ts` - City search functionality
- `src/__tests__/cityWeatherAndRankings.test.ts` - Weather and rankings
- `src/__tests__/travelFlow.test.ts` - Complete travel flow
- `src/__tests__/services.test.ts` - Service layer tests

See [TEST_DOCUMENTATION.md](./TEST_DOCUMENTATION.md) for detailed test documentation.

### CLI Integration Tests

Manual integration tests for end-to-end flows:

```bash
npm run test:weather      # Test weather API
npm run test:city-search  # Test city search
npm run test:city-weather # Test weather + rankings
npm run test:travel-flow # Test complete flow
```

## External APIs

### Open-Meteo API

The API integrates with [Open-Meteo](http://www.openmeteo.com/) for:
- **Geocoding**: City name → coordinates
- **Weather Forecasts**: Coordinates → 7-day weather forecast

**Features:**
- ✅ Free and open-source
- ✅ No API key required
- ✅ Generous rate limits
- ✅ Configurable via environment variables

See [OPEN_METEO_API_DOCS.md](./OPEN_METEO_API_DOCS.md) for detailed API documentation.

## Database Schema

### Tables

- **activities** - Activity management
- **cities** - City names (50 cities seeded)
- **weather_code_conditions** - WMO weather codes and conditions

### Models

- `Activity` - Activity entity with CRUD operations
- `City` - City entity (name only)
- `WeatherCodeCondition` - Weather code mapping to human-readable conditions

## Documentation

- [TEST_DOCUMENTATION.md](./TEST_DOCUMENTATION.md) - Comprehensive test documentation
- [OPEN_METEO_API_DOCS.md](./OPEN_METEO_API_DOCS.md) - Open-Meteo API integration details
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Architecture overview
- [ARCHITECTURE_EXAMPLE.md](./ARCHITECTURE_EXAMPLE.md) - Architecture examples

## Technology Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js
- **GraphQL**: Apollo Server Express + TypeGraphQL
- **Database**: PostgreSQL 15
- **ORM**: TypeORM
- **Testing**: Jest + ts-jest
- **Containerization**: Docker + Docker Compose

## License

ISC

## Contributing

1. Create a feature branch
2. Make your changes
3. Add/update tests
4. Run tests: `npm test`
5. Submit a pull request


## Omissions & Trade-offs
Ive opted for a dockerised method to attempt having all dev run a bit quicker and cleaner as multiple projects on a single computer can get hard to manage. Ive noticed npm run dev can run the schema sync but migrations are to be manually actioned for efficiency. That being said npm run dev runs the docker container however doesnt show on docker desktop and so i need to have the postgres running but NOT api, that will be done with npm run dev

Ive grappled with separating models and schema out however for scalability ive chosen this method as it does have more options to extend into a parent model/structure for larger projects. However the tradeoff there is we can get (if not considered) conflicing structures for the same peices of data which will cause trouble. Ive stuck with having them separated out as i still feel its worth having them all managed separately for clarity.

I had to roll back from gql 16 to 15 as the types file for 16 appear to cause more problems than the benefits given. Legacy peer deps when installing will make it run but will cause unknown errors in the code itself which i deemed not worth it as 15 is still stable and not outdated.

Chose to keep weather codes in the db so it can be dynamically updated, slower but better than hard coded values in my opinion

I used a migration to seed cities as well as grabbing all cities from an api was somewhat time consuming and could cause confusions between cities, towns etc. Given more time this should be fixed.

Chose typeorm as im familiar with it however it comes with a few frustrations with case sensitivity (umongst other things) that can cause a steeper learning curve where other options may be preferable 

I found the openmateo docs to be somewhat difficult to read cleanly with translations etc, ive included an ai generated doc guide in this project that was used to do the actual calls to great success...trade off is that i could be missing some functions such as importing or auto searching cities ...

## Given more time

I would have cleaned up my helper files as i think i added them in an attempt to make things more modular but not to the greatest effect.

I would love to add more functions in the activity ranking services to have hasSnow and hasCoast functionality, that way saving a need to calculate unnessesairly for cities where those activities are not applicable.
Ideally sort out my dockerised approach as i feel some setup i did was not needed.
Add a queue system (bullmq) to help request traffic operate cleaner for scalability reasons i think it could be handy.

More robust error handling with possible tracking methods. also perhaps throwing graphql errors instead of console errors?

Adding the activities to a db table and have them loop through and apply to cities based off of if they have a coast, snow etc so we can not only add more activities dynamically but also omit the ones not applicable

PDF builder using pdf-node to give user printable reports 

Ability to choose date ranges for the rankings, right now we use the default 7 day

Better usage of enums in the db so repreated values are not only heavily typed but forced!


## Use of AI tools

Ive used basic cursor to do lots of the readme and general md files for documentation. I did inform the structure and schema methods i like to use and used the aid in project setup as well as the calculations needed for ranking activities as i needed rough numbers to determine rankings and found ai can whip those basic functions up nicely. I did disagree with merging schema and models together for reasons stated above in ommissions and trade offs but as a whole did leverage ai to a strong degree, espectially with documentation for this project and for openmeteo.

Also the seed migrations were ai generated for bulk information input with no effort, along with unit and cli testing however i did have to be very specific and change lots of structures to ensure i 'overtested' but also making it readable to determine what is acutally a pass and what is a fail. 

I designed the db schema structures myself as i found AI isnt quite there yet when it comes to intuitive design for scalability. And the project layout was done by myself with no ai suggestions taken into account but rather using it to critique the architecture to see what gaps or shortcomings (none detected by ai but it tends to be agreeable)

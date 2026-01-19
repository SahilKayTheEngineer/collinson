import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedWeatherCodeConditions1768742824588 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create weather_code_conditions table if it doesn't exist
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS weather_code_conditions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "weatherCode" INTEGER UNIQUE NOT NULL,
        condition VARCHAR(255) NOT NULL,
        category VARCHAR(100),
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Insert WMO Weather interpretation codes
    await queryRunner.query(`
      INSERT INTO weather_code_conditions ("weatherCode", condition, category, "createdAt", "updatedAt")
      VALUES 
        (0, 'Clear sky', 'clear', NOW(), NOW()),
        (1, 'Mainly clear', 'clouds', NOW(), NOW()),
        (2, 'Partly cloudy', 'clouds', NOW(), NOW()),
        (3, 'Overcast', 'clouds', NOW(), NOW()),
        (45, 'Foggy', 'fog', NOW(), NOW()),
        (48, 'Depositing rime fog', 'fog', NOW(), NOW()),
        (51, 'Light drizzle', 'drizzle', NOW(), NOW()),
        (53, 'Moderate drizzle', 'drizzle', NOW(), NOW()),
        (55, 'Dense drizzle', 'drizzle', NOW(), NOW()),
        (56, 'Light freezing drizzle', 'drizzle', NOW(), NOW()),
        (57, 'Dense freezing drizzle', 'drizzle', NOW(), NOW()),
        (61, 'Slight rain', 'rain', NOW(), NOW()),
        (63, 'Moderate rain', 'rain', NOW(), NOW()),
        (65, 'Heavy rain', 'rain', NOW(), NOW()),
        (66, 'Light freezing rain', 'rain', NOW(), NOW()),
        (67, 'Heavy freezing rain', 'rain', NOW(), NOW()),
        (71, 'Slight snow fall', 'snow', NOW(), NOW()),
        (73, 'Moderate snow fall', 'snow', NOW(), NOW()),
        (75, 'Heavy snow fall', 'snow', NOW(), NOW()),
        (77, 'Snow grains', 'snow', NOW(), NOW()),
        (80, 'Slight rain showers', 'showers', NOW(), NOW()),
        (81, 'Moderate rain showers', 'showers', NOW(), NOW()),
        (82, 'Violent rain showers', 'showers', NOW(), NOW()),
        (85, 'Slight snow showers', 'snow_showers', NOW(), NOW()),
        (86, 'Heavy snow showers', 'snow_showers', NOW(), NOW()),
        (95, 'Thunderstorm', 'thunderstorm', NOW(), NOW()),
        (96, 'Thunderstorm with slight hail', 'thunderstorm', NOW(), NOW()),
        (99, 'Thunderstorm with heavy hail', 'thunderstorm', NOW(), NOW())
      ON CONFLICT ("weatherCode") DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove all weather code conditions
    await queryRunner.query(`
      DELETE FROM weather_code_conditions 
      WHERE "weatherCode" IN (
        0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57,
        61, 63, 65, 66, 67, 71, 73, 75, 77,
        80, 81, 82, 85, 86, 95, 96, 99
      );
    `);
  }
}

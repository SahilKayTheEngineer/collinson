import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedCities1768742794493 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create cities table if it doesn't exist (handled by synchronize or previous migration)
    // Insert 50 popular cities
    await queryRunner.query(`
      INSERT INTO cities (id, name, "createdAt", "updatedAt")
      VALUES 
        (gen_random_uuid(), 'New York', NOW(), NOW()),
        (gen_random_uuid(), 'London', NOW(), NOW()),
        (gen_random_uuid(), 'Paris', NOW(), NOW()),
        (gen_random_uuid(), 'Tokyo', NOW(), NOW()),
        (gen_random_uuid(), 'Sydney', NOW(), NOW()),
        (gen_random_uuid(), 'Cape Town', NOW(), NOW()),
        (gen_random_uuid(), 'Los Angeles', NOW(), NOW()),
        (gen_random_uuid(), 'Dubai', NOW(), NOW()),
        (gen_random_uuid(), 'Singapore', NOW(), NOW()),
        (gen_random_uuid(), 'Hong Kong', NOW(), NOW()),
        (gen_random_uuid(), 'Barcelona', NOW(), NOW()),
        (gen_random_uuid(), 'Rome', NOW(), NOW()),
        (gen_random_uuid(), 'Amsterdam', NOW(), NOW()),
        (gen_random_uuid(), 'Berlin', NOW(), NOW()),
        (gen_random_uuid(), 'Vienna', NOW(), NOW()),
        (gen_random_uuid(), 'Prague', NOW(), NOW()),
        (gen_random_uuid(), 'Madrid', NOW(), NOW()),
        (gen_random_uuid(), 'Athens', NOW(), NOW()),
        (gen_random_uuid(), 'Istanbul', NOW(), NOW()),
        (gen_random_uuid(), 'Cairo', NOW(), NOW()),
        (gen_random_uuid(), 'Bangkok', NOW(), NOW()),
        (gen_random_uuid(), 'Bali', NOW(), NOW()),
        (gen_random_uuid(), 'Mumbai', NOW(), NOW()),
        (gen_random_uuid(), 'Delhi', NOW(), NOW()),
        (gen_random_uuid(), 'Shanghai', NOW(), NOW()),
        (gen_random_uuid(), 'Beijing', NOW(), NOW()),
        (gen_random_uuid(), 'Seoul', NOW(), NOW()),
        (gen_random_uuid(), 'Moscow', NOW(), NOW()),
        (gen_random_uuid(), 'São Paulo', NOW(), NOW()),
        (gen_random_uuid(), 'Rio de Janeiro', NOW(), NOW()),
        (gen_random_uuid(), 'Buenos Aires', NOW(), NOW()),
        (gen_random_uuid(), 'Mexico City', NOW(), NOW()),
        (gen_random_uuid(), 'Toronto', NOW(), NOW()),
        (gen_random_uuid(), 'Vancouver', NOW(), NOW()),
        (gen_random_uuid(), 'Chicago', NOW(), NOW()),
        (gen_random_uuid(), 'San Francisco', NOW(), NOW()),
        (gen_random_uuid(), 'Miami', NOW(), NOW()),
        (gen_random_uuid(), 'Las Vegas', NOW(), NOW()),
        (gen_random_uuid(), 'Seattle', NOW(), NOW()),
        (gen_random_uuid(), 'Boston', NOW(), NOW()),
        (gen_random_uuid(), 'Melbourne', NOW(), NOW()),
        (gen_random_uuid(), 'Auckland', NOW(), NOW()),
        (gen_random_uuid(), 'Stockholm', NOW(), NOW()),
        (gen_random_uuid(), 'Copenhagen', NOW(), NOW()),
        (gen_random_uuid(), 'Oslo', NOW(), NOW()),
        (gen_random_uuid(), 'Helsinki', NOW(), NOW()),
        (gen_random_uuid(), 'Warsaw', NOW(), NOW()),
        (gen_random_uuid(), 'Budapest', NOW(), NOW()),
        (gen_random_uuid(), 'Lisbon', NOW(), NOW()),
        (gen_random_uuid(), 'Dublin', NOW(), NOW())
      ON CONFLICT (name) DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove all seeded cities
    await queryRunner.query(`
      DELETE FROM cities 
      WHERE name IN (
        'New York', 'London', 'Paris', 'Tokyo', 'Sydney',
        'Cape Town', 'Los Angeles', 'Dubai', 'Singapore', 'Hong Kong',
        'Barcelona', 'Rome', 'Amsterdam', 'Berlin', 'Vienna',
        'Prague', 'Madrid', 'Athens', 'Istanbul', 'Cairo',
        'Bangkok', 'Bali', 'Mumbai', 'Delhi', 'Shanghai',
        'Beijing', 'Seoul', 'Moscow', 'São Paulo', 'Rio de Janeiro',
        'Buenos Aires', 'Mexico City', 'Toronto', 'Vancouver', 'Chicago',
        'San Francisco', 'Miami', 'Las Vegas', 'Seattle', 'Boston',
        'Melbourne', 'Auckland', 'Stockholm', 'Copenhagen', 'Oslo',
        'Helsinki', 'Warsaw', 'Budapest', 'Lisbon', 'Dublin'
      );
    `);
  }
}

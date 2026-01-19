import { DataSource } from 'typeorm';
import 'reflect-metadata';
import { Activity } from './models/Activity';
import { City } from './models/City';
import { WeatherCodeCondition } from './models/WeatherCodeCondition';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'api_user',
  password: process.env.DB_PASSWORD || 'api_password',
  database: process.env.DB_NAME || 'collinson_db',
  synchronize: process.env.NODE_ENV !== 'production', // Auto-sync schema unless in production
  logging: process.env.NODE_ENV !== 'production',
  entities: [Activity, City, WeatherCodeCondition],
  migrations: [__dirname + '/migrations/**/*.ts'],
  subscribers: [__dirname + '/subscribers/**/*.ts'],
});

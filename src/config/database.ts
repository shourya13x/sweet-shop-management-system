import { DataSource } from 'typeorm';
import path from 'path';

const isTest = process.env.NODE_ENV === 'test';
const databasePath = isTest
  ? path.join(__dirname, '../../sweet-shop-test.db')
  : path.join(__dirname, '../../sweet-shop.db');

export const AppDataSource = new DataSource({
  type: 'sqlite',
  database: databasePath,
  synchronize: true, // Enable for development/testing, use migrations in production
  logging: false,
  entities: [path.join(__dirname, '../**/*.entity.ts')],
  migrations: [path.join(__dirname, '../migrations/*.ts')],
});

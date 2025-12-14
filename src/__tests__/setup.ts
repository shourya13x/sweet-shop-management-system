import { AppDataSource } from '../config/database';

// Set JWT_SECRET for tests
process.env.JWT_SECRET = 'test-secret-key-for-testing';

beforeAll(async () => {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }
});

afterAll(async () => {
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }
});

beforeEach(async () => {
  // Ensure database is initialized
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }
  // Note: Individual test suites should manage their own cleanup
  // to avoid clearing data set up in beforeAll hooks
});

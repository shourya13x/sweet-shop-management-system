import { AppDataSource } from '../config/database';
import { User } from '../auth/user.entity';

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
  
  // Clear all tables before each test
  const userRepository = AppDataSource.getRepository(User);
  await userRepository.clear();
});

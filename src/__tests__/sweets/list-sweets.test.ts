import request from 'supertest';
import app from '../../app';
import { AppDataSource } from '../../config/database';
import { User, UserRole } from '../../auth/user.entity';
import { Sweet } from '../../sweets/sweet.entity';
import bcrypt from 'bcrypt';
import { generateToken } from '../../common/utils/jwt.util';

describe('GET /api/sweets', () => {
  let userToken: string;

  beforeAll(async () => {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    // Clear any existing data
    const userRepository = AppDataSource.getRepository(User);
    const sweetRepository = AppDataSource.getRepository(Sweet);
    await sweetRepository.clear();
    await userRepository.clear();

    // Create test user
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const user = userRepository.create({
      email: 'list-user@test.com',
      password: hashedPassword,
      role: UserRole.USER,
    });
    const savedUser = await userRepository.save(user);
    userToken = generateToken(savedUser.id, savedUser.role);

    // Create test sweets
    const sweets = [
      { name: 'Chocolate Bar', category: 'Chocolate', price: 2.50, quantity: 100 },
      { name: 'Gummy Bears', category: 'Gummies', price: 1.75, quantity: 200 },
      { name: 'Lollipop', category: 'Hard Candy', price: 0.50, quantity: 150 },
    ];

    for (const sweet of sweets) {
      const sweetEntity = sweetRepository.create(sweet);
      await sweetRepository.save(sweetEntity);
    }
  });

  afterAll(async () => {
    if (AppDataSource.isInitialized) {
      const userRepository = AppDataSource.getRepository(User);
      const sweetRepository = AppDataSource.getRepository(Sweet);
      await userRepository.clear();
      await sweetRepository.clear();
    }
  });

  it('should return all sweets when authenticated', async () => {
    const response = await request(app)
      .get('/api/sweets')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThanOrEqual(3);
    expect(response.body[0]).toHaveProperty('id');
    expect(response.body[0]).toHaveProperty('name');
    expect(response.body[0]).toHaveProperty('category');
    expect(response.body[0]).toHaveProperty('price');
    expect(response.body[0]).toHaveProperty('quantity');
  });

  it('should return 401 when not authenticated', async () => {
    const response = await request(app)
      .get('/api/sweets')
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

import request from 'supertest';
import app from '../../app';
import { AppDataSource } from '../../config/database';
import { User, UserRole } from '../../auth/user.entity';
import { Sweet } from '../../sweets/sweet.entity';
import bcrypt from 'bcrypt';
import { generateToken } from '../../common/utils/jwt.util';

describe('GET /api/sweets/search', () => {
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
      email: 'search-user@test.com',
      password: hashedPassword,
      role: UserRole.USER,
    });
    const savedUser = await userRepository.save(user);
    userToken = generateToken(savedUser.id, savedUser.role);

    // Create test sweets
    const sweets = [
      { name: 'Chocolate Bar', category: 'Chocolate', price: 2.50, quantity: 100 },
      { name: 'Dark Chocolate', category: 'Chocolate', price: 3.00, quantity: 50 },
      { name: 'Gummy Bears', category: 'Gummies', price: 1.75, quantity: 200 },
      { name: 'Lollipop', category: 'Hard Candy', price: 0.50, quantity: 150 },
      { name: 'Candy Cane', category: 'Hard Candy', price: 1.00, quantity: 75 },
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

  it('should search sweets by name (partial match)', async () => {
    const response = await request(app)
      .get('/api/sweets/search')
      .set('Authorization', `Bearer ${userToken}`)
      .query({ name: 'Chocolate' })
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBe(2);
    expect(response.body.every((s: Sweet) => s.name.includes('Chocolate'))).toBe(true);
  });

  it('should search sweets by category', async () => {
    const response = await request(app)
      .get('/api/sweets/search')
      .set('Authorization', `Bearer ${userToken}`)
      .query({ category: 'Hard Candy' })
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBe(2);
    expect(response.body.every((s: Sweet) => s.category === 'Hard Candy')).toBe(true);
  });

  it('should search sweets by price range', async () => {
    const response = await request(app)
      .get('/api/sweets/search')
      .set('Authorization', `Bearer ${userToken}`)
      .query({ minPrice: 1.00, maxPrice: 2.00 })
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body.every((s: any) => {
      const price = typeof s.price === 'string' ? parseFloat(s.price) : s.price;
      return price >= 1.00 && price <= 2.00;
    })).toBe(true);
  });

  it('should search sweets with multiple filters', async () => {
    const response = await request(app)
      .get('/api/sweets/search')
      .set('Authorization', `Bearer ${userToken}`)
      .query({ category: 'Chocolate', minPrice: 2.00 })
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.every((s: any) => {
      const price = typeof s.price === 'string' ? parseFloat(s.price) : s.price;
      return s.category === 'Chocolate' && price >= 2.00;
    })).toBe(true);
  });

  it('should return empty array when no matches found', async () => {
    const response = await request(app)
      .get('/api/sweets/search')
      .set('Authorization', `Bearer ${userToken}`)
      .query({ name: 'NonExistentSweet' })
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBe(0);
  });

  it('should return 401 when not authenticated', async () => {
    const response = await request(app)
      .get('/api/sweets/search')
      .query({ name: 'Chocolate' })
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

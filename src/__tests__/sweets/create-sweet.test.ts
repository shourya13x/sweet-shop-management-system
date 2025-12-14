import request from 'supertest';
import app from '../../app';
import { AppDataSource } from '../../config/database';
import { User, UserRole } from '../../auth/user.entity';
import bcrypt from 'bcrypt';
import { generateToken } from '../../common/utils/jwt.util';

describe('POST /api/sweets', () => {
  let userToken: string;
  let adminToken: string;

  beforeAll(async () => {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    // Create test users
    const userRepository = AppDataSource.getRepository(User);
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const user = userRepository.create({
      email: 'sweets-user@test.com',
      password: hashedPassword,
      role: UserRole.USER,
    });
    const savedUser = await userRepository.save(user);
    userToken = generateToken(savedUser.id, savedUser.role);

    const admin = userRepository.create({
      email: 'sweets-admin@test.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    });
    const savedAdmin = await userRepository.save(admin);
    adminToken = generateToken(savedAdmin.id, savedAdmin.role);
  });

  afterAll(async () => {
    if (AppDataSource.isInitialized) {
      const userRepository = AppDataSource.getRepository(User);
      await userRepository.clear();
    }
  });

  it('should create a sweet successfully as USER', async () => {
    const response = await request(app)
      .post('/api/sweets')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Chocolate Bar',
        category: 'Chocolate',
        price: 2.50,
        quantity: 100,
      })
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.name).toBe('Chocolate Bar');
    expect(response.body.category).toBe('Chocolate');
    expect(parseFloat(response.body.price)).toBe(2.50);
    expect(response.body.quantity).toBe(100);
  });

  it('should create a sweet successfully as ADMIN', async () => {
    const response = await request(app)
      .post('/api/sweets')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Gummy Bears',
        category: 'Gummies',
        price: 1.75,
        quantity: 200,
      })
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.name).toBe('Gummy Bears');
  });

  it('should return 401 when not authenticated', async () => {
    const response = await request(app)
      .post('/api/sweets')
      .send({
        name: 'Test Sweet',
        category: 'Test',
        price: 1.00,
        quantity: 50,
      })
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 400 when name is missing', async () => {
    const response = await request(app)
      .post('/api/sweets')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        category: 'Chocolate',
        price: 2.50,
        quantity: 100,
      })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 400 when category is missing', async () => {
    const response = await request(app)
      .post('/api/sweets')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Chocolate Bar',
        price: 2.50,
        quantity: 100,
      })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 400 when price is missing', async () => {
    const response = await request(app)
      .post('/api/sweets')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Chocolate Bar',
        category: 'Chocolate',
        quantity: 100,
      })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 400 when price is zero or negative', async () => {
    const response = await request(app)
      .post('/api/sweets')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Chocolate Bar',
        category: 'Chocolate',
        price: 0,
        quantity: 100,
      })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 400 when quantity is negative', async () => {
    const response = await request(app)
      .post('/api/sweets')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Chocolate Bar',
        category: 'Chocolate',
        price: 2.50,
        quantity: -1,
      })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  it('should default quantity to 0 when not provided', async () => {
    const response = await request(app)
      .post('/api/sweets')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Test Sweet',
        category: 'Test',
        price: 1.00,
      })
      .expect(201);

    expect(response.body.quantity).toBe(0);
  });
});

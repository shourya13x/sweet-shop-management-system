import request from 'supertest';
import app from '../../app';
import { AppDataSource } from '../../config/database';
import { User, UserRole } from '../../auth/user.entity';
import { Sweet } from '../../sweets/sweet.entity';
import bcrypt from 'bcrypt';
import { generateToken } from '../../common/utils/jwt.util';

describe('PUT /api/sweets/:id', () => {
  let userToken: string;
  let adminToken: string;
  let sweetId: string;

  beforeAll(async () => {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    // Clear any existing data
    const userRepository = AppDataSource.getRepository(User);
    const sweetRepository = AppDataSource.getRepository(Sweet);
    await sweetRepository.clear();
    await userRepository.clear();

    // Create test users
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const user = userRepository.create({
      email: 'update-user@test.com',
      password: hashedPassword,
      role: UserRole.USER,
    });
    const savedUser = await userRepository.save(user);
    userToken = generateToken(savedUser.id, savedUser.role);

    const admin = userRepository.create({
      email: 'update-admin@test.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    });
    const savedAdmin = await userRepository.save(admin);
    adminToken = generateToken(savedAdmin.id, savedAdmin.role);

    // Create test sweet
    const sweet = sweetRepository.create({
      name: 'Original Sweet',
      category: 'Test',
      price: 1.00,
      quantity: 50,
    });
    const savedSweet = await sweetRepository.save(sweet);
    sweetId = savedSweet.id;
  });

  afterAll(async () => {
    if (AppDataSource.isInitialized) {
      const userRepository = AppDataSource.getRepository(User);
      const sweetRepository = AppDataSource.getRepository(Sweet);
      await userRepository.clear();
      await sweetRepository.clear();
    }
  });

  it('should update sweet successfully as USER', async () => {
    const response = await request(app)
      .put(`/api/sweets/${sweetId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Updated Sweet',
        category: 'Updated Category',
        price: 2.50,
        quantity: 100,
      })
      .expect(200);

    expect(response.body.name).toBe('Updated Sweet');
    expect(response.body.category).toBe('Updated Category');
    expect(parseFloat(response.body.price)).toBe(2.50);
    expect(response.body.quantity).toBe(100);
  });

  it('should update sweet successfully as ADMIN', async () => {
    // Create another sweet for admin test
    const sweetRepository = AppDataSource.getRepository(Sweet);
    const sweet = sweetRepository.create({
      name: 'Admin Sweet',
      category: 'Test',
      price: 1.00,
      quantity: 50,
    });
    const savedSweet = await sweetRepository.save(sweet);

    const response = await request(app)
      .put(`/api/sweets/${savedSweet.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Admin Updated Sweet',
        price: 3.00,
      })
      .expect(200);

    expect(response.body.name).toBe('Admin Updated Sweet');
  });

  it('should return 404 when sweet does not exist', async () => {
    const fakeId = '00000000-0000-0000-0000-000000000000';
    const response = await request(app)
      .put(`/api/sweets/${fakeId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Updated Name',
      })
      .expect(404);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 400 when price is zero or negative', async () => {
    const response = await request(app)
      .put(`/api/sweets/${sweetId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        price: -1,
      })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 400 when quantity is negative', async () => {
    const response = await request(app)
      .put(`/api/sweets/${sweetId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        quantity: -1,
      })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 401 when not authenticated', async () => {
    const response = await request(app)
      .put(`/api/sweets/${sweetId}`)
      .send({
        name: 'Updated Name',
      })
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

import request from 'supertest';
import app from '../../app';
import { AppDataSource } from '../../config/database';
import { User, UserRole } from '../../auth/user.entity';
import { Sweet } from '../../sweets/sweet.entity';
import bcrypt from 'bcrypt';
import { generateToken } from '../../common/utils/jwt.util';

describe('POST /api/sweets/:id/restock', () => {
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
      email: 'restock-user@test.com',
      password: hashedPassword,
      role: UserRole.USER,
    });
    const savedUser = await userRepository.save(user);
    userToken = generateToken(savedUser.id, savedUser.role);

    const admin = userRepository.create({
      email: 'restock-admin@test.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    });
    const savedAdmin = await userRepository.save(admin);
    adminToken = generateToken(savedAdmin.id, savedAdmin.role);

    // Create test sweet
    const sweet = sweetRepository.create({
      name: 'Sweet to Restock',
      category: 'Test',
      price: 2.50,
      quantity: 10,
    });
    const savedSweet = await sweetRepository.save(sweet);
    sweetId = savedSweet.id;
  });

  afterAll(async () => {
    if (AppDataSource.isInitialized) {
      const userRepository = AppDataSource.getRepository(User);
      const sweetRepository = AppDataSource.getRepository(Sweet);
      await sweetRepository.clear();
      await userRepository.clear();
    }
  });

  it('should successfully restock sweet as ADMIN with specified amount', async () => {
    // Get initial quantity
    const sweetRepository = AppDataSource.getRepository(Sweet);
    const sweetBefore = await sweetRepository.findOne({ where: { id: sweetId } });
    const initialQuantity = sweetBefore!.quantity;
    const restockAmount = 5;

    const response = await request(app)
      .post(`/api/sweets/${sweetId}/restock`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ quantity: restockAmount })
      .expect(200);

    expect(response.body).toHaveProperty('id');
    expect(response.body.quantity).toBe(initialQuantity + restockAmount);

    // Verify quantity was actually increased in database
    const sweetAfter = await sweetRepository.findOne({ where: { id: sweetId } });
    expect(sweetAfter!.quantity).toBe(initialQuantity + restockAmount);
  });

  it('should default to restock amount of 1 when quantity not provided', async () => {
    // Get initial quantity
    const sweetRepository = AppDataSource.getRepository(Sweet);
    const sweetBefore = await sweetRepository.findOne({ where: { id: sweetId } });
    const initialQuantity = sweetBefore!.quantity;

    const response = await request(app)
      .post(`/api/sweets/${sweetId}/restock`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({})
      .expect(200);

    expect(response.body.quantity).toBe(initialQuantity + 1);

    // Verify quantity was actually increased in database
    const sweetAfter = await sweetRepository.findOne({ where: { id: sweetId } });
    expect(sweetAfter!.quantity).toBe(initialQuantity + 1);
  });

  it('should return 403 when USER tries to restock', async () => {
    const response = await request(app)
      .post(`/api/sweets/${sweetId}/restock`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ quantity: 10 })
      .expect(403);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error.toLowerCase()).toContain('admin');
  });

  it('should return 400 when restock amount is 0', async () => {
    const response = await request(app)
      .post(`/api/sweets/${sweetId}/restock`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ quantity: 0 })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 400 when restock amount is negative', async () => {
    const response = await request(app)
      .post(`/api/sweets/${sweetId}/restock`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ quantity: -5 })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 404 when sweet does not exist', async () => {
    const fakeId = '00000000-0000-0000-0000-000000000000';
    const response = await request(app)
      .post(`/api/sweets/${fakeId}/restock`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ quantity: 10 })
      .expect(404);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 401 when not authenticated', async () => {
    const response = await request(app)
      .post(`/api/sweets/${sweetId}/restock`)
      .send({ quantity: 10 })
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

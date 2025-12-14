import request from 'supertest';
import app from '../../app';
import { AppDataSource } from '../../config/database';
import { User, UserRole } from '../../auth/user.entity';
import { Sweet } from '../../sweets/sweet.entity';
import bcrypt from 'bcrypt';
import { generateToken } from '../../common/utils/jwt.util';

describe('POST /api/sweets/:id/purchase', () => {
  let userToken: string;
  let adminToken: string;
  let sweetId: string;
  let outOfStockSweetId: string;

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
      email: 'purchase-user@test.com',
      password: hashedPassword,
      role: UserRole.USER,
    });
    const savedUser = await userRepository.save(user);
    userToken = generateToken(savedUser.id, savedUser.role);

    const admin = userRepository.create({
      email: 'purchase-admin@test.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    });
    const savedAdmin = await userRepository.save(admin);
    adminToken = generateToken(savedAdmin.id, savedAdmin.role);

    // Create test sweets
    const availableSweet = sweetRepository.create({
      name: 'Available Sweet',
      category: 'Test',
      price: 2.50,
      quantity: 10,
    });
    const savedAvailable = await sweetRepository.save(availableSweet);
    sweetId = savedAvailable.id;

    const outOfStockSweet = sweetRepository.create({
      name: 'Out of Stock Sweet',
      category: 'Test',
      price: 1.00,
      quantity: 0,
    });
    const savedOutOfStock = await sweetRepository.save(outOfStockSweet);
    outOfStockSweetId = savedOutOfStock.id;
  });

  afterAll(async () => {
    if (AppDataSource.isInitialized) {
      const userRepository = AppDataSource.getRepository(User);
      const sweetRepository = AppDataSource.getRepository(Sweet);
      await sweetRepository.clear();
      await userRepository.clear();
    }
  });

  it('should successfully purchase sweet as USER and decrease quantity by 1', async () => {
    // Get initial quantity
    const sweetRepository = AppDataSource.getRepository(Sweet);
    const sweetBefore = await sweetRepository.findOne({ where: { id: sweetId } });
    const initialQuantity = sweetBefore!.quantity;

    const response = await request(app)
      .post(`/api/sweets/${sweetId}/purchase`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    expect(response.body).toHaveProperty('id');
    expect(response.body.quantity).toBe(initialQuantity - 1);

    // Verify quantity was actually decreased in database
    const sweetAfter = await sweetRepository.findOne({ where: { id: sweetId } });
    expect(sweetAfter!.quantity).toBe(initialQuantity - 1);
  });

  it('should successfully purchase sweet as ADMIN and decrease quantity by 1', async () => {
    // Get initial quantity
    const sweetRepository = AppDataSource.getRepository(Sweet);
    const sweetBefore = await sweetRepository.findOne({ where: { id: sweetId } });
    const initialQuantity = sweetBefore!.quantity;

    const response = await request(app)
      .post(`/api/sweets/${sweetId}/purchase`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(response.body.quantity).toBe(initialQuantity - 1);
  });

  it('should return 400 when trying to purchase sweet with quantity = 0', async () => {
    const response = await request(app)
      .post(`/api/sweets/${outOfStockSweetId}/purchase`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error.toLowerCase()).toContain('out of stock');
  });

  it('should return 404 when sweet does not exist', async () => {
    const fakeId = '00000000-0000-0000-0000-000000000000';
    const response = await request(app)
      .post(`/api/sweets/${fakeId}/purchase`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(404);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 401 when not authenticated', async () => {
    const response = await request(app)
      .post(`/api/sweets/${sweetId}/purchase`)
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

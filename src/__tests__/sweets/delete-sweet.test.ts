import request from 'supertest';
import app from '../../app';
import { AppDataSource } from '../../config/database';
import { User, UserRole } from '../../auth/user.entity';
import { Sweet } from '../../sweets/sweet.entity';
import bcrypt from 'bcrypt';
import { generateToken } from '../../common/utils/jwt.util';

describe('DELETE /api/sweets/:id', () => {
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
      email: 'delete-user@test.com',
      password: hashedPassword,
      role: UserRole.USER,
    });
    const savedUser = await userRepository.save(user);
    userToken = generateToken(savedUser.id, savedUser.role);

    const admin = userRepository.create({
      email: 'delete-admin@test.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    });
    const savedAdmin = await userRepository.save(admin);
    adminToken = generateToken(savedAdmin.id, savedAdmin.role);
  });

  afterAll(async () => {
    if (AppDataSource.isInitialized) {
      const userRepository = AppDataSource.getRepository(User);
      const sweetRepository = AppDataSource.getRepository(Sweet);
      await userRepository.clear();
      await sweetRepository.clear();
    }
  });

  it('should delete sweet successfully as ADMIN', async () => {
    // Create a sweet to delete
    const sweetRepository = AppDataSource.getRepository(Sweet);
    const sweet = sweetRepository.create({
      name: 'Sweet to Delete',
      category: 'Test',
      price: 1.00,
      quantity: 50,
    });
    const savedSweet = await sweetRepository.save(sweet);

    const response = await request(app)
      .delete(`/api/sweets/${savedSweet.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(response.body).toHaveProperty('message');

    // Verify sweet is deleted
    const deletedSweet = await sweetRepository.findOne({ where: { id: savedSweet.id } });
    expect(deletedSweet).toBeNull();
  });

  it('should return 403 when USER tries to delete sweet', async () => {
    // Create a sweet
    const sweetRepository = AppDataSource.getRepository(Sweet);
    const sweet = sweetRepository.create({
      name: 'Protected Sweet',
      category: 'Test',
      price: 1.00,
      quantity: 50,
    });
    const savedSweet = await sweetRepository.save(sweet);

    const response = await request(app)
      .delete(`/api/sweets/${savedSweet.id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error.toLowerCase()).toContain('admin');

    // Verify sweet still exists
    const existingSweet = await sweetRepository.findOne({ where: { id: savedSweet.id } });
    expect(existingSweet).not.toBeNull();
  });

  it('should return 404 when sweet does not exist', async () => {
    const fakeId = '00000000-0000-0000-0000-000000000000';
    const response = await request(app)
      .delete(`/api/sweets/${fakeId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(404);

    expect(response.body).toHaveProperty('error');
  });

  it('should return 401 when not authenticated', async () => {
    const fakeId = '00000000-0000-0000-0000-000000000000';
    const response = await request(app)
      .delete(`/api/sweets/${fakeId}`)
      .expect(401);

    expect(response.body).toHaveProperty('error');
  });
});

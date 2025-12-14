import request from 'supertest';
import app from '../../app';
import { AppDataSource } from '../../config/database';
import { User, UserRole } from '../../auth/user.entity';
import { Sweet } from '../../sweets/sweet.entity';
import bcrypt from 'bcrypt';
import { generateToken } from '../../common/utils/jwt.util';

describe('Authorization Middleware (Admin Only)', () => {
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
      email: 'auth-user@test.com',
      password: hashedPassword,
      role: UserRole.USER,
    });
    const savedUser = await userRepository.save(user);
    userToken = generateToken(savedUser.id, savedUser.role);

    const admin = userRepository.create({
      email: 'auth-admin@test.com',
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

  describe('Admin-only routes', () => {
    it('should return 403 when USER tries to access admin-only route', async () => {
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

    it('should allow ADMIN to access admin-only route', async () => {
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
        .expect(200); // Route exists and allows admin

      expect(response.body).toBeDefined();
    });

    it('should return 403 when USER tries to restock', async () => {
      // Create a sweet
      const sweetRepository = AppDataSource.getRepository(Sweet);
      const sweet = sweetRepository.create({
        name: 'Sweet to Restock',
        category: 'Test',
        price: 1.00,
        quantity: 50,
      });
      const savedSweet = await sweetRepository.save(sweet);

      const response = await request(app)
        .post(`/api/sweets/${savedSweet.id}/restock`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 10 })
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should allow ADMIN to restock', async () => {
      // Create a sweet
      const sweetRepository = AppDataSource.getRepository(Sweet);
      const sweet = sweetRepository.create({
        name: 'Sweet to Restock',
        category: 'Test',
        price: 1.00,
        quantity: 50,
      });
      const savedSweet = await sweetRepository.save(sweet);

      const response = await request(app)
        .post(`/api/sweets/${savedSweet.id}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 10 })
        .expect(200); // Route exists and allows admin

      expect(response.body).toBeDefined();
    });
  });
});

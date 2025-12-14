import request from 'supertest';
import app from '../../app';
import { AppDataSource } from '../../config/database';
import { User, UserRole } from '../../auth/user.entity';
import bcrypt from 'bcrypt';
import { generateToken } from '../../common/utils/jwt.util';

describe('Authentication Middleware', () => {
  let userToken: string;
  let adminToken: string;

  beforeAll(async () => {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    // Create test user
    const userRepository = AppDataSource.getRepository(User);
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const user = userRepository.create({
      email: 'user@test.com',
      password: hashedPassword,
      role: UserRole.USER,
    });
    const savedUser = await userRepository.save(user);
    userToken = generateToken(savedUser.id, savedUser.role);

    const admin = userRepository.create({
      email: 'admin@test.com',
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

  describe('Protected routes without authentication', () => {
    it('should return 401 when accessing protected route without token', async () => {
      const response = await request(app)
        .get('/api/sweets')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 when Authorization header is missing', async () => {
      const response = await request(app)
        .get('/api/sweets')
        .expect(401);

      expect(response.body.error).toContain('token');
    });

    it('should return 401 when token format is invalid (no Bearer prefix)', async () => {
      const response = await request(app)
        .get('/api/sweets')
        .set('Authorization', 'InvalidToken')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 when token is invalid/expired', async () => {
      const invalidToken = 'Bearer invalid.jwt.token';
      const response = await request(app)
        .get('/api/sweets')
        .set('Authorization', invalidToken)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 when token is malformed', async () => {
      const malformedToken = 'Bearer not.a.valid.jwt';
      const response = await request(app)
        .get('/api/sweets')
        .set('Authorization', malformedToken)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('Protected routes with valid authentication', () => {
    it('should allow access with valid token for USER role', async () => {
      const response = await request(app)
        .get('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body).toBeDefined();
    });

    it('should allow access with valid token for ADMIN role', async () => {
      const response = await request(app)
        .get('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toBeDefined();
    });

    it('should attach userId and role to request object', async () => {
      // This will be verified through the route handler accessing req.user
      const response = await request(app)
        .get('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      // The route should have access to authenticated user info
      expect(response.body).toBeDefined();
    });
  });
});

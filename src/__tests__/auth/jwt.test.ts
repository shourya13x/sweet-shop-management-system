import jwt from 'jsonwebtoken';
import { generateToken } from '../../common/utils/jwt.util';
import { UserRole } from '../../auth/user.entity';

describe('JWT Token Generation', () => {
  const originalSecret = process.env.JWT_SECRET;

  beforeAll(() => {
    process.env.JWT_SECRET = 'test_secret_key';
  });

  afterAll(() => {
    if (originalSecret) {
      process.env.JWT_SECRET = originalSecret;
    } else {
      delete process.env.JWT_SECRET;
    }
  });

  it('should generate a valid JWT token with userId and role', () => {
    const userId = 'test-user-id';
    const role = UserRole.USER;

    const token = generateToken(userId, role);

    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(0);

    // Decode and verify token payload
    const decoded = jwt.verify(token, 'test_secret_key') as jwt.JwtPayload;
    expect(decoded.userId).toBe(userId);
    expect(decoded.role).toBe(role);
  });

  it('should include expiry time in token', () => {
    const userId = 'test-user-id';
    const role = UserRole.USER;

    const token = generateToken(userId, role);
    const decoded = jwt.decode(token) as jwt.JwtPayload;

    expect(decoded).toHaveProperty('exp');
    expect(decoded).toHaveProperty('iat');
    
    // Verify expiry is approximately 1 hour from now
    const now = Math.floor(Date.now() / 1000);
    const expiry = decoded.exp!;
    const expectedExpiry = now + 3600; // 1 hour in seconds
    
    // Allow 5 second tolerance
    expect(Math.abs(expiry - expectedExpiry)).toBeLessThan(5);
  });

  it('should throw error when JWT_SECRET is not defined', () => {
    delete process.env.JWT_SECRET;

    expect(() => {
      generateToken('test-user-id', UserRole.USER);
    }).toThrow('JWT_SECRET is not defined');

    // Restore for other tests
    process.env.JWT_SECRET = 'test_secret_key';
  });
});

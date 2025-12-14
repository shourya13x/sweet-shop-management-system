import jwt from 'jsonwebtoken';
import { UserRole } from '../../auth/user.entity';

export interface JwtPayload {
  userId: string;
  role: UserRole;
}

export function generateToken(userId: string, role: UserRole): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined');
  }

  const payload: JwtPayload = {
    userId,
    role,
  };

  return jwt.sign(payload, secret, {
    expiresIn: '1h',
  });
}

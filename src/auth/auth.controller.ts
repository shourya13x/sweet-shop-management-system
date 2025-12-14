import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { User } from './user.entity';
import { AuthService } from './auth.service';
import { isValidEmail } from '../common/validators/email.validator';
import { generateToken } from '../common/utils/jwt.util';

function getAuthService(): AuthService {
  if (!AppDataSource.isInitialized) {
    throw new Error('Database not initialized');
  }
  const userRepository = AppDataSource.getRepository(User);
  return new AuthService(userRepository);
}

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Invalid email format' });
      return;
    }

    if (!password) {
      res.status(400).json({ error: 'Password is required' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }

    // Register user
    const authService = getAuthService();
    const user = await authService.register(email, password);

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    if (error instanceof Error && error.message === 'Email already registered') {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }

    if (!password) {
      res.status(400).json({ error: 'Password is required' });
      return;
    }

    // Login user
    const authService = getAuthService();
    const user = await authService.login(email, password);

    // Generate JWT token
    const token = generateToken(user.id, user.role);

    res.status(200).json({ token });
  } catch (error) {
    if (error instanceof Error && error.message === 'Invalid credentials') {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

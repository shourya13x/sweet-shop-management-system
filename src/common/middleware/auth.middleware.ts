import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.util';

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({ error: 'Authorization token is required' });
      return;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      res.status(401).json({ error: 'Invalid token format. Use: Bearer <token>' });
      return;
    }

    const token = parts[1];
    const decoded = verifyToken(token);

    // Attach user info to request
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Invalid token' || error.message === 'Token expired') {
        res.status(401).json({ error: error.message });
        return;
      }
    }
    res.status(401).json({ error: 'Authentication failed' });
  }
}

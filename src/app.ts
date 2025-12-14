import express from 'express';
import cors from 'cors';
import { register, login } from './auth/auth.controller';
import {
  createSweet,
  getAllSweets,
  searchSweets,
  updateSweet,
  deleteSweet,
} from './sweets/sweets.controller';
import { purchaseSweet, restockSweet } from './inventory/inventory.controller';
import { authenticate } from './common/middleware/auth.middleware';
import { requireAdmin } from './common/middleware/authorization.middleware';

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Health check route
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

// Auth routes (public)
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);

// Protected routes - Sweets
app.post('/api/sweets', authenticate, createSweet);
app.get('/api/sweets', authenticate, getAllSweets);
app.get('/api/sweets/search', authenticate, searchSweets);
app.put('/api/sweets/:id', authenticate, updateSweet);
app.delete('/api/sweets/:id', authenticate, requireAdmin, deleteSweet);

// Protected routes - Inventory
app.post('/api/sweets/:id/purchase', authenticate, purchaseSweet);
app.post('/api/sweets/:id/restock', authenticate, requireAdmin, restockSweet);

export default app;

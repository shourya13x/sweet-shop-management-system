import express from 'express';
import { register } from './auth/auth.controller';

const app = express();

// Middleware
app.use(express.json());

// Health check route
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

// Auth routes
app.post('/api/auth/register', register);

export default app;

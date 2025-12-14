import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { Sweet } from './sweet.entity';
import { SweetsService } from './sweets.service';

function getSweetsService(): SweetsService {
  if (!AppDataSource.isInitialized) {
    throw new Error('Database not initialized');
  }
  const sweetRepository = AppDataSource.getRepository(Sweet);
  return new SweetsService(sweetRepository);
}

export const createSweet = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, category, price, quantity } = req.body;

    if (!name) {
      res.status(400).json({ error: 'Name is required' });
      return;
    }

    if (!category) {
      res.status(400).json({ error: 'Category is required' });
      return;
    }

    if (price === undefined) {
      res.status(400).json({ error: 'Price is required' });
      return;
    }

    const sweetsService = getSweetsService();
    const sweet = await sweetsService.create({ name, category, price, quantity });

    res.status(201).json(sweet);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllSweets = async (_req: Request, res: Response): Promise<void> => {
  try {
    const sweetsService = getSweetsService();
    const sweets = await sweetsService.findAll();
    res.status(200).json(sweets);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const searchSweets = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, category, minPrice, maxPrice } = req.query;

    const filters: {
      name?: string;
      category?: string;
      minPrice?: number;
      maxPrice?: number;
    } = {};

    if (name) filters.name = name as string;
    if (category) filters.category = category as string;
    if (minPrice) filters.minPrice = parseFloat(minPrice as string);
    if (maxPrice) filters.maxPrice = parseFloat(maxPrice as string);

    const sweetsService = getSweetsService();
    const sweets = await sweetsService.search(filters);

    res.status(200).json(sweets);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateSweet = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, category, price, quantity } = req.body;

    const sweetsService = getSweetsService();
    const sweet = await sweetsService.update(id, { name, category, price, quantity });

    res.status(200).json(sweet);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Sweet not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(400).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteSweet = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const sweetsService = getSweetsService();
    await sweetsService.delete(id);

    res.status(200).json({ message: 'Sweet deleted successfully' });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Sweet not found') {
        res.status(404).json({ error: error.message });
        return;
      }
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};


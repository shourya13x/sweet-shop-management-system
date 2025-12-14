import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { Sweet } from '../sweets/sweet.entity';
import { InventoryService } from './inventory.service';

function getInventoryService(): InventoryService {
  if (!AppDataSource.isInitialized) {
    throw new Error('Database not initialized');
  }
  const sweetRepository = AppDataSource.getRepository(Sweet);
  return new InventoryService(sweetRepository);
}

export const purchaseSweet = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const inventoryService = getInventoryService();
    const sweet = await inventoryService.purchase(id);

    res.status(200).json(sweet);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Sweet not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      if (error.message === 'Sweet is out of stock') {
        res.status(400).json({ error: error.message });
        return;
      }
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const restockSweet = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    const restockAmount = quantity !== undefined ? quantity : 1;

    const inventoryService = getInventoryService();
    const sweet = await inventoryService.restock(id, restockAmount);

    res.status(200).json(sweet);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Sweet not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      if (error.message === 'Restock quantity must be greater than 0') {
        res.status(400).json({ error: error.message });
        return;
      }
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

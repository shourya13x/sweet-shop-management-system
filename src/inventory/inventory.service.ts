import { Repository } from 'typeorm';
import { Sweet } from '../sweets/sweet.entity';

export class InventoryService {
  constructor(private sweetRepository: Repository<Sweet>) {}

  async purchase(sweetId: string): Promise<Sweet> {
    const sweet = await this.sweetRepository.findOne({ where: { id: sweetId } });
    
    if (!sweet) {
      throw new Error('Sweet not found');
    }

    if (sweet.quantity === 0) {
      throw new Error('Sweet is out of stock');
    }

    sweet.quantity -= 1;
    return await this.sweetRepository.save(sweet);
  }

  async restock(sweetId: string, quantity: number = 1): Promise<Sweet> {
    const sweet = await this.sweetRepository.findOne({ where: { id: sweetId } });
    
    if (!sweet) {
      throw new Error('Sweet not found');
    }

    if (quantity <= 0) {
      throw new Error('Restock quantity must be greater than 0');
    }

    sweet.quantity += quantity;
    return await this.sweetRepository.save(sweet);
  }
}

import { Repository } from 'typeorm';
import { Sweet } from './sweet.entity';
import { validateSweet, hasValidationErrors } from '../common/validators/sweet.validator';

export class SweetsService {
  constructor(private sweetRepository: Repository<Sweet>) {}

  async create(data: {
    name: string;
    category: string;
    price: number;
    quantity?: number;
  }): Promise<Sweet> {
    const errors = validateSweet(data);
    if (hasValidationErrors(errors)) {
      const errorMessage = Object.values(errors).join(', ');
      throw new Error(errorMessage);
    }

    const sweet = this.sweetRepository.create({
      name: data.name,
      category: data.category,
      price: data.price,
      quantity: data.quantity ?? 0,
    });

    return await this.sweetRepository.save(sweet);
  }

  async findAll(): Promise<Sweet[]> {
    return await this.sweetRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async search(filters: {
    name?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
  }): Promise<Sweet[]> {
    const queryBuilder = this.sweetRepository.createQueryBuilder('sweet');

    if (filters.name) {
      queryBuilder.andWhere('sweet.name LIKE :name', { name: `%${filters.name}%` });
    }

    if (filters.category) {
      queryBuilder.andWhere('sweet.category = :category', { category: filters.category });
    }

    if (filters.minPrice !== undefined) {
      queryBuilder.andWhere('sweet.price >= :minPrice', { minPrice: filters.minPrice });
    }

    if (filters.maxPrice !== undefined) {
      queryBuilder.andWhere('sweet.price <= :maxPrice', { maxPrice: filters.maxPrice });
    }

    return await queryBuilder.getMany();
  }

  async findOne(id: string): Promise<Sweet | null> {
    return await this.sweetRepository.findOne({ where: { id } });
  }

  async update(id: string, data: {
    name?: string;
    category?: string;
    price?: number;
    quantity?: number;
  }): Promise<Sweet> {
    const sweet = await this.findOne(id);
    if (!sweet) {
      throw new Error('Sweet not found');
    }

    const errors = validateSweet(data);
    if (hasValidationErrors(errors)) {
      const errorMessage = Object.values(errors).join(', ');
      throw new Error(errorMessage);
    }

    if (data.name !== undefined) sweet.name = data.name;
    if (data.category !== undefined) sweet.category = data.category;
    if (data.price !== undefined) sweet.price = data.price;
    if (data.quantity !== undefined) sweet.quantity = data.quantity;

    return await this.sweetRepository.save(sweet);
  }

  async delete(id: string): Promise<void> {
    const sweet = await this.findOne(id);
    if (!sweet) {
      throw new Error('Sweet not found');
    }

    await this.sweetRepository.remove(sweet);
  }
}

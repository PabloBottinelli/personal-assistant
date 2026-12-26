import { afterEach, describe, expect, it, vi } from 'vitest';
import { CategoriesService } from './categories.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('CategoriesService', () => {
  const prisma = {
    category: {
      findMany: vi.fn()
    }
  };

  const service = new CategoriesService(prisma as unknown as PrismaService);

  afterEach(() => vi.clearAllMocks());

  it('should retrieve categories ordered by name', async () => {
    const categories = [
      { id: '1', name: 'Alimentación' },
      { id: '2', name: 'Transporte' }
    ];

    prisma.category.findMany.mockResolvedValue(categories);

    const result = await service.findAll();

    expect(result).toEqual(categories);
    expect(prisma.category.findMany).toHaveBeenCalledWith({
      orderBy: { name: 'asc' }
    });
  });

  it('should return an empty array when no categories exist', async () => {
    prisma.category.findMany.mockResolvedValue([]);

    const result = await service.findAll();

    expect(result).toEqual([]);
  });
});
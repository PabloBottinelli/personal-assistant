import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CategoriesService } from './categories.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

describe('CategoriesService', () => {
  const prisma = {
    category: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
  };

  const service = new CategoriesService(prisma as unknown as PrismaService);

  beforeEach(() => vi.resetAllMocks());

  it('should retrieve categories ordered by name', async () => {
    const categories = [
      { id: '1', name: 'Alimentación' },
      { id: '2', name: 'Transporte' },
    ];

    prisma.category.findMany.mockResolvedValue(categories);

    const result = await service.findAll();

    expect(result).toEqual(categories);
    expect(prisma.category.findMany).toHaveBeenCalledWith({
      orderBy: { name: 'asc' },
    });
  });

  it('should return an empty array when no categories exist', async () => {
    prisma.category.findMany.mockResolvedValue([]);

    const result = await service.findAll();

    expect(result).toEqual([]);
  });

  it('should create a category', async () => {
    const category = { id: '1', name: 'Supermercado' };

    prisma.category.create.mockResolvedValue(category);

    const result = await service.create({ name: 'Supermercado' });

    expect(result).toEqual(category);
    expect(prisma.category.create).toHaveBeenCalledWith({
      data: { name: 'Supermercado' },
    });
  });

  it('should reject duplicate categories', async () => {
    const error = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint violation',
      { code: 'P2002', clientVersion: '7.10.1' },
    );

    prisma.category.create.mockRejectedValue(error);

    await expect(service.create({ name: 'supermercado' })).rejects.toThrow(
      'La categoría ya existe.',
    );
  });

  it('should propagate unexpected database errors', async () => {
    const error = new Error('Database unavailable');

    prisma.category.create.mockRejectedValue(error);

    await expect(service.create({ name: 'Supermercado' })).rejects.toBe(error);
  });
});

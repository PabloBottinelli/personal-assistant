import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PeopleService } from './people.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

describe('PeopleService', () => {
  const prisma = {
    person: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
  };

  const service = new PeopleService(prisma as unknown as PrismaService);

  beforeEach(() => vi.resetAllMocks());

  it('should retrieve people ordered by name', async () => {
    const people = [
      { id: '1', name: 'Juan' },
      { id: '2', name: 'Pablo' },
    ];

    prisma.person.findMany.mockResolvedValue(people);

    const result = await service.findAll();

    expect(result).toEqual(people);
    expect(prisma.person.findMany).toHaveBeenCalledWith({
      orderBy: { name: 'asc' },
    });
  });

  it('should return an empty array when no people exist', async () => {
    prisma.person.findMany.mockResolvedValue([]);

    const result = await service.findAll();

    expect(result).toEqual([]);
  });

  it('should create a person', async () => {
    const person = { id: '1', name: 'Pablo' };

    prisma.person.create.mockResolvedValue(person);

    const result = await service.create({ name: 'Pablo' });

    expect(result).toEqual(person);
    expect(prisma.person.create).toHaveBeenCalledWith({
      data: { name: 'Pablo' },
    });
  });

  it('should reject duplicate people', async () => {
    const error = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint violation',
      { code: 'P2002', clientVersion: '7.10.1' },
    );

    prisma.person.create.mockRejectedValue(error);

    await expect(service.create({ name: 'Pablo' })).rejects.toThrow(
      'La persona ya existe.',
    );
  });

  it('should propagate unexpected database errors', async () => {
    const error = new Error('Database unavailable');

    prisma.person.create.mockRejectedValue(error);

    await expect(service.create({ name: 'Juan' })).rejects.toBe(error);
  });
});

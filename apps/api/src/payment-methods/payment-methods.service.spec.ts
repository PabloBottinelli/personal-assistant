import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PaymentMethodsService } from './payment-methods.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

describe('PaymentMethodsService', () => {
  const prisma = {
    paymentMethod: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
  };

  const service = new PaymentMethodsService(prisma as unknown as PrismaService);

  beforeEach(() => vi.resetAllMocks());

  it('should retrieve payment methods ordered by name', async () => {
    const paymentMethods = [
      { id: '1', name: 'Galicia Visa', type: 'CREDIT' },
      { id: '2', name: 'Macro Amex', type: 'CREDIT' },
    ];

    prisma.paymentMethod.findMany.mockResolvedValue(paymentMethods);

    const result = await service.findAll();

    expect(result).toEqual(paymentMethods);
    expect(prisma.paymentMethod.findMany).toHaveBeenCalledWith({
      orderBy: { name: 'asc' },
    });
  });

  it('should return an empty array when no payment methods exist', async () => {
    prisma.paymentMethod.findMany.mockResolvedValue([]);

    const result = await service.findAll();

    expect(result).toEqual([]);
  });

  it('should create a payment method', async () => {
    const paymentMethod = { id: '1', name: 'Galicia Visa', type: 'CREDIT' };

    prisma.paymentMethod.create.mockResolvedValue(paymentMethod);

    const result = await service.create({
      name: 'Galicia Visa',
      type: 'CREDIT',
    });

    expect(result).toEqual(paymentMethod);
    expect(prisma.paymentMethod.create).toHaveBeenCalledWith({
      data: { name: 'Galicia Visa', type: 'CREDIT' },
    });
  });

  it('should reject duplicate payment methods', async () => {
    const error = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint violation',
      { code: 'P2002', clientVersion: '7.10.1' },
    );

    prisma.paymentMethod.create.mockRejectedValue(error);

    await expect(
      service.create({ name: 'Galicia Visa', type: 'CREDIT' }),
    ).rejects.toThrow('El método de pago ya existe.');
  });

  it('should propagate unexpected database errors', async () => {
    const error = new Error('Database unavailable');

    prisma.paymentMethod.create.mockRejectedValue(error);

    await expect(
      service.create({ name: 'Galicia Visa', type: 'CREDIT' }),
    ).rejects.toBe(error);
  });
});

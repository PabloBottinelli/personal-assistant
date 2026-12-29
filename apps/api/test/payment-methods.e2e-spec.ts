import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { Prisma } from '../src/generated/prisma/client.js';
import { PaymentMethodsModule } from '../src/payment-methods/payment-methods.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { configureApp } from '../src/configure-app.js';

describe('Payment Methods API', () => {
    let app: INestApplication<App>;

    const prismaMock = {
        paymentMethod: {
            findMany: vi.fn(),
            create: vi.fn()
        }
    };

    beforeEach(async () => {
        vi.resetAllMocks();

        const module = await Test.createTestingModule({
            imports: [PaymentMethodsModule]
        })
            .overrideProvider(PrismaService)
            .useValue(prismaMock)
            .compile();

        app = module.createNestApplication();
        configureApp(app);
        await app.init();
    });

    afterEach(async () => {
        await app.close();
    });

    it('GET /payment-methods should return all payment methods', async () => {
        const paymentMethods = [
            { id: '1', name: 'Galicia Visa', type: 'CREDIT' },
            { id: '2', name: 'Macro Visa', type: 'CREDIT' }
        ];

        prismaMock.paymentMethod.findMany.mockResolvedValue(paymentMethods);

        const response = await request(app.getHttpServer())
            .get('/payment-methods')
            .expect(200);

        expect(response.body).toEqual(paymentMethods);
    });

    it('POST /payment-methods should create a payment methods', async () => {
        const paymentMethod = { id: '1', name: 'Galicia Visa', type: 'CREDIT' };

        prismaMock.paymentMethod.create.mockResolvedValue(paymentMethod);

        await request(app.getHttpServer())
            .post('/payment-methods')
            .send({ name: '  Galicia Visa  ', type: 'CREDIT' })
            .expect(201)
            .expect(paymentMethod);

        expect(prismaMock.paymentMethod.create).toHaveBeenCalledWith({
            data: { name: 'Galicia Visa', type: 'CREDIT' }
        });
    });

    it('POST /payment-methods should reject an empty name', async () => {
        await request(app.getHttpServer())
            .post('/payment-methods')
            .send({ name: '   ', type: 'CREDIT' })
            .expect(400);

        expect(prismaMock.paymentMethod.create).not.toHaveBeenCalled();
    });

    it('POST /payment-methods should reject invalid types', async () => {
        await request(app.getHttpServer())
            .post('/payment-methods')
            .send({ name: 123, type: 'CREDIT' })
            .expect(400);

        expect(prismaMock.paymentMethod.create).not.toHaveBeenCalled();
    });

    it('POST /payment-methods should reject duplicate payment method', async () => {
        const error = new Prisma.PrismaClientKnownRequestError(
            'Unique constraint violation',
            { code: 'P2002', clientVersion: '7.10.1' }
        );

        prismaMock.paymentMethod.create.mockRejectedValue(error);

        await request(app.getHttpServer())
            .post('/payment-methods')
            .send({ name: 'Galicia Visa', type: 'CREDIT' })
            .expect(409);
    });

    it('POST /payment-methods should reject unexpected fields', async () => {
        await request(app.getHttpServer())
            .post('/payment-methods')
            .send({ name: 'Galicia Visa', type: 'CREDIT', admin: true })
            .expect(400);

        expect(prismaMock.paymentMethod.create).not.toHaveBeenCalled();
    });

    it('POST /payment-methods should reject names longer than 80 characters', async () => {
        await request(app.getHttpServer())
            .post('/payment-methods')
            .send({ name: 'a'.repeat(81), type: 'CREDIT' })
            .expect(400);

        expect(prismaMock.paymentMethod.create).not.toHaveBeenCalled();
    });

    it.each([
        ['missing type', { name: 'Galicia Visa' }],
        ['unknown enum value', { name: 'Galicia Visa', type: 'CRYPTO' }],
        ['lowercase enum value', { name: 'Galicia Visa', type: 'credit' }],
        ['wrong data type', { name: 'Galicia Visa', type: 123 }],
        ['null value', { name: 'Galicia Visa', type: null }],
    ])('should return 400 for %s', async (_label, body) => {
        await request(app.getHttpServer())
            .post('/payment-methods')
            .send(body)
            .expect(400);

        expect(prismaMock.paymentMethod.create).not.toHaveBeenCalled();
    });
});
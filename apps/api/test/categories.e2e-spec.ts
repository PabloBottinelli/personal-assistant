import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { Prisma } from '../src/generated/prisma/client.js';
import { CategoriesModule } from '../src/categories/categories.module.js';
import { createTestApp } from './helpers/create-test-app.js';

describe('Categories API', () => {
  let app: INestApplication<App>;

  const prismaMock = {
    category: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    app = await createTestApp(CategoriesModule, prismaMock);
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /categories should return all categories', async () => {
    const categories = [
      { id: '1', name: 'Alimentación' },
      { id: '2', name: 'Transporte' },
    ];

    prismaMock.category.findMany.mockResolvedValue(categories);

    const response = await request(app.getHttpServer())
      .get('/categories')
      .expect(200);

    expect(response.body).toEqual(categories);
  });

  it('POST /categories should create a category', async () => {
    const category = { id: '1', name: 'Supermercado' };

    prismaMock.category.create.mockResolvedValue(category);

    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: '  Supermercado  ' })
      .expect(201)
      .expect(category);

    expect(prismaMock.category.create).toHaveBeenCalledWith({
      data: { name: 'Supermercado' },
    });
  });

  it.each([
    ['empty name', { name: '   ' }],
    ['invalid name type', { name: 123 }],
    ['name longer than 80 characters', { name: 'a'.repeat(81) }],
    ['unexpected field', { name: 'Supermercado', admin: true }],
  ])('POST /categories should reject %s', async (_case, body) => {
    await request(app.getHttpServer())
      .post('/categories')
      .send(body)
      .expect(400);

    expect(prismaMock.category.create).not.toHaveBeenCalled();
  });

  it('POST /categories should reject duplicate categories', async () => {
    const error = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint violation',
      { code: 'P2002', clientVersion: '7.10.1' },
    );

    prismaMock.category.create.mockRejectedValue(error);

    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: 'supermercado' })
      .expect(409);
  });
});

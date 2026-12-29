import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { Prisma } from '../src/generated/prisma/client.js';
import { CategoriesModule } from '../src/categories/categories.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { configureApp } from '../src/configure-app.js';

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

    const module = await Test.createTestingModule({
      imports: [CategoriesModule],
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

  it('POST /categories should reject an empty name', async () => {
    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: '   ' })
      .expect(400);

    expect(prismaMock.category.create).not.toHaveBeenCalled();
  });

  it('POST /categories should reject invalid types', async () => {
    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: 123 })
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

  it('POST /categories should reject unexpected fields', async () => {
    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: 'Supermercado', admin: true })
      .expect(400);

    expect(prismaMock.category.create).not.toHaveBeenCalled();
  });

  it('POST /categories should reject names longer than 80 characters', async () => {
    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: 'a'.repeat(81) })
      .expect(400);

    expect(prismaMock.category.create).not.toHaveBeenCalled();
  });
});

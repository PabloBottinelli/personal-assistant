import { afterEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { CategoriesModule } from '../src/categories/categories.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { configureApp } from '../src/configure-app.js';

describe('Categories API', () => {
  let app: INestApplication<App>;

  afterEach(async () => {
    if (app) await app.close();
  });

  const prismaMock = {
    category: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn()
    }
  };

  it('GET /categories should return all categories', async () => {
    const categories = [
      { id: '1', name: 'Alimentación' },
      { id: '2', name: 'Transporte' }
    ];

    prismaMock.category.findMany.mockResolvedValue(categories);

    const module = await Test.createTestingModule({
      imports: [CategoriesModule]
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = module.createNestApplication();

    configureApp(app);

    await app.init();

    const response = await request(app.getHttpServer())
      .get('/categories')
      .expect(200);

    expect(response.body).toEqual(categories);
  });

  it('POST /categories should create a category', async () => {
    const category = { id: '1', name: 'Supermercado' };

    prismaMock.category.findFirst.mockResolvedValue(null);
    prismaMock.category.create.mockResolvedValue(category);

    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: 'Supermercado' })
      .expect(201)
      .expect(category);
  });

  it('POST /categories should reject an empty name', async () => {
    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: '   ' })
      .expect(400);

    expect(prismaMock.category.create).not.toHaveBeenCalled();
  });
});
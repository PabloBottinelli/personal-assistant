import { afterEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { CategoriesModule } from '../src/categories/categories.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Categories API', () => {
  let app: INestApplication<App>;

  afterEach(async () => {
    if (app) await app.close();
  });

  it('GET /categories should return all categories', async () => {
    const categories = [
      { id: '1', name: 'Alimentación' },
      { id: '2', name: 'Transporte' }
    ];

    const prismaMock = {
      category: {
        findMany: vi.fn().mockResolvedValue(categories)
      }
    };

    const module = await Test.createTestingModule({
      imports: [CategoriesModule]
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = module.createNestApplication();
    await app.init();

    const response = await request(app.getHttpServer())
      .get('/categories')
      .expect(200);

    expect(response.body).toEqual(categories);
  });
});
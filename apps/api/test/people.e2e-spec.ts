import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { Prisma } from '../src/generated/prisma/client.js';
import { PeopleModule } from '../src/people/people.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { configureApp } from '../src/configure-app.js';

describe('People API', () => {
  let app: INestApplication<App>;

  const prismaMock = {
    person: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module = await Test.createTestingModule({
      imports: [PeopleModule],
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

  it('GET /people should return all people', async () => {
    const people = [
      { id: '1', name: 'Pablo' },
      { id: '2', name: 'Juan' },
    ];

    prismaMock.person.findMany.mockResolvedValue(people);

    const response = await request(app.getHttpServer())
      .get('/people')
      .expect(200);

    expect(response.body).toEqual(people);
  });

  it('POST /people should create a person', async () => {
    const person = { id: '1', name: 'Juan' };

    prismaMock.person.create.mockResolvedValue(person);

    await request(app.getHttpServer())
      .post('/people')
      .send({ name: '  Juan  ' })
      .expect(201)
      .expect(person);

    expect(prismaMock.person.create).toHaveBeenCalledWith({
      data: { name: 'Juan' },
    });
  });

  it('POST /people should reject an empty name', async () => {
    await request(app.getHttpServer())
      .post('/people')
      .send({ name: '   ' })
      .expect(400);

    expect(prismaMock.person.create).not.toHaveBeenCalled();
  });

  it('POST /people should reject invalid types', async () => {
    await request(app.getHttpServer())
      .post('/people')
      .send({ name: 123 })
      .expect(400);

    expect(prismaMock.person.create).not.toHaveBeenCalled();
  });

  it('POST /people should reject duplicate people', async () => {
    const error = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint violation',
      { code: 'P2002', clientVersion: '7.10.1' },
    );

    prismaMock.person.create.mockRejectedValue(error);

    await request(app.getHttpServer())
      .post('/people')
      .send({ name: 'Juan' })
      .expect(409);
  });

  it('POST /people should reject unexpected fields', async () => {
    await request(app.getHttpServer())
      .post('/people')
      .send({ name: 'Juan', admin: true })
      .expect(400);

    expect(prismaMock.person.create).not.toHaveBeenCalled();
  });

  it('POST /people should reject names longer than 80 characters', async () => {
    await request(app.getHttpServer())
      .post('/people')
      .send({ name: 'a'.repeat(81) })
      .expect(400);

    expect(prismaMock.person.create).not.toHaveBeenCalled();
  });
});

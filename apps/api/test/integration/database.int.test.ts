import { randomUUID } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { ConflictException } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaService } from '../../src/prisma/prisma.service.js';
import { PeopleService } from '../../src/people/people.service.js';
import { CategoriesService } from '../../src/categories/categories.service.js';

const databaseUrl = process.env['DATABASE_URL'];

if (!databaseUrl || new URL(databaseUrl).pathname !== '/personal_assistant_test') {
  throw new Error('Integration tests require personal_assistant_test');
}

const prisma = new PrismaService(new ConfigService({ DATABASE_URL: databaseUrl }));

const peopleService = new PeopleService(prisma);
const categoriesService = new CategoriesService(prisma);

beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('PostgreSQL integration', () => {

  it('should create and retrieve a person', async () => {
    const name = `Integration-${randomUUID()}`;

    const person = await peopleService.create({ name });

    try {
      const stored = await prisma.person.findUnique({
        where: { id: person.id }
      });

      expect(stored).not.toBeNull();
      expect(stored?.name).toBe(name);
    } finally {
      await prisma.person.delete({
        where: { id: person.id }
      });
    }
  });

  it('should reject case-insensitive duplicate people', async () => {
    const name = `Integration-${randomUUID()}`;

    const person = await peopleService.create({ name });

    try {
      await expect(
        peopleService.create({ name: name.toUpperCase() })
      ).rejects.toBeInstanceOf(ConflictException);

      const count = await prisma.person.count({
        where: { name }
      });

      expect(count).toBe(1);
    } finally {
      await prisma.person.delete({
        where: { id: person.id }
      });
    }
  });

  it('should reject case-insensitive duplicate categories', async () => {
    const name = `Integration-${randomUUID()}`;

    const category = await categoriesService.create({ name });

    try {
      await expect(
        categoriesService.create({ name: name.toUpperCase() })
      ).rejects.toBeInstanceOf(ConflictException);

      const count = await prisma.category.count({
        where: { name }
      });

      expect(count).toBe(1);
    } finally {
      await prisma.category.delete({
        where: { id: category.id }
      });
    }
  });

});
import type { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { App } from 'supertest/types.js';

import { PrismaService } from '../../src/prisma/prisma.service.js';
import { configureApp } from '../../src/configure-app.js';

export async function createTestApp(
  moduleClass: Type<unknown>,
  prismaMock: object,
): Promise<INestApplication<App>> {
  const testingModule = await Test.createTestingModule({
    imports: [moduleClass],
  })
    .overrideProvider(PrismaService)
    .useValue(prismaMock)
    .compile();

  const app = testingModule.createNestApplication<INestApplication<App>>();

  configureApp(app);
  await app.init();

  return app;
}

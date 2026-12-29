import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

config({ path: '.env.test', override: true });

const databaseUrl = process.env['DATABASE_URL'];

if (!databaseUrl || new URL(databaseUrl).pathname !== '/personal_assistant_test') {
  throw new Error('La conexión debe apuntar a personal_assistant_test');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations'
  },
  datasource: {
    url: databaseUrl
  }
});
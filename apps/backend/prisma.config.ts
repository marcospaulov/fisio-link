import { config } from 'dotenv';
import { defineConfig } from '@prisma/config';

config({ path: '.env' });
config({ path: '.env.local', override: true });

export default defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    url: process.env.DATABASE_URL || 'postgresql://postgres:senha123@db:5432/fisiolink',
  },
});

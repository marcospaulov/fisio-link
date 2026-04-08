import 'dotenv/config';
import { defineConfig } from '@prisma/config';

export default defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    // Usar process.env com fallback para evitar que o comando prisma generate falhe se a variável estiver ausente no build
    url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/fisiolink',
  },
});

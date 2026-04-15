import { config } from 'dotenv';
import { defineConfig } from '@prisma/config';

// Carrega .env primeiro, depois .env.local sobrescreve (local tem prioridade)
config({ path: '.env' });
config({ path: '.env.local', override: true });

export default defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    // Usar process.env com fallback para evitar que o comando prisma generate falhe se a variável estiver ausente no build
    url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/fisiolink',
  },
});

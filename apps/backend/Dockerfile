FROM node:24-alpine AS deps
WORKDIR /app
COPY package*.json ./
COPY apps/backend/package*.json ./apps/backend/
RUN npm ci --workspace=apps/backend && mkdir -p /app/apps/backend/node_modules

FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/backend/node_modules ./apps/backend/node_modules
COPY . .
WORKDIR /app/apps/backend
# Fornece uma URL dummy apenas p/ o prisma generate não quebrar no build
# Já que no build o DATABASE_URL do runtime não está disponível
ENV DATABASE_URL="postgresql://placeholder:5432/db"
RUN rm -f prisma/.env && npx prisma generate
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
RUN apk add --no-cache openssl

COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder /app/apps/backend/package.json ./apps/backend/
COPY --from=builder /app/apps/backend/prisma ./apps/backend/prisma
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/backend/node_modules ./apps/backend/node_modules
COPY apps/backend/start.sh /app/apps/backend/start.sh

WORKDIR /app/apps/backend
RUN sed -i 's/\r//' start.sh && chmod +x start.sh

EXPOSE 3333
CMD ["./start.sh"]

#!/bin/sh
# Aguarda o banco de dados estar pronto (opcional, mas recomendado)
# npx prisma db push sincroniza o schema com o banco sem precisar de migrations manuais p/ o MVP
npx prisma db push --accept-data-loss
# Inicia a aplicação
npm run start:prod

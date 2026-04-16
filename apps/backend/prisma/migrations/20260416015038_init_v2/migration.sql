-- CreateEnum
CREATE TYPE "StatusVerificacao" AS ENUM ('PENDENTE', 'APROVADO', 'REJEITADO');

-- CreateEnum
CREATE TYPE "DiaSemana" AS ENUM ('SEGUNDA', 'TERCA', 'QUARTA', 'QUINTA', 'SEXTA', 'SABADO', 'DOMINGO');

-- CreateEnum
CREATE TYPE "StatusAgendamento" AS ENUM ('PENDENTE', 'CONFIRMADO', 'CANCELADO', 'CONCLUIDO', 'EXPIRADO');

-- AlterTable
ALTER TABLE "fisioterapeutas" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "foto_documento_crefito" TEXT,
ADD COLUMN     "foto_perfil" TEXT,
ADD COLUMN     "media_avaliacao" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "status_verificacao" "StatusVerificacao" NOT NULL DEFAULT 'PENDENTE',
ADD COLUMN     "total_avaliacoes" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "disponibilidades" (
    "id_disponibilidade" SERIAL NOT NULL,
    "id_fisioterapeuta" INTEGER NOT NULL,
    "dia_semana" "DiaSemana" NOT NULL,
    "hora_inicio" TEXT NOT NULL,
    "hora_fim" TEXT NOT NULL,

    CONSTRAINT "disponibilidades_pkey" PRIMARY KEY ("id_disponibilidade")
);

-- CreateTable
CREATE TABLE "agendamentos" (
    "id_agendamento" SERIAL NOT NULL,
    "id_paciente" INTEGER NOT NULL,
    "id_fisioterapeuta" INTEGER NOT NULL,
    "data_hora" TIMESTAMP(3) NOT NULL,
    "status" "StatusAgendamento" NOT NULL DEFAULT 'PENDENTE',
    "observacoes" TEXT,
    "expires_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agendamentos_pkey" PRIMARY KEY ("id_agendamento")
);

-- CreateTable
CREATE TABLE "avaliacoes" (
    "id_avaliacao" SERIAL NOT NULL,
    "id_agendamento" INTEGER NOT NULL,
    "id_fisioterapeuta" INTEGER NOT NULL,
    "nota" INTEGER NOT NULL,
    "comentario" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "avaliacoes_pkey" PRIMARY KEY ("id_avaliacao")
);

-- CreateIndex
CREATE UNIQUE INDEX "disponibilidades_id_fisioterapeuta_dia_semana_hora_inicio_key" ON "disponibilidades"("id_fisioterapeuta", "dia_semana", "hora_inicio");

-- CreateIndex
CREATE UNIQUE INDEX "avaliacoes_id_agendamento_key" ON "avaliacoes"("id_agendamento");

-- AddForeignKey
ALTER TABLE "disponibilidades" ADD CONSTRAINT "disponibilidades_id_fisioterapeuta_fkey" FOREIGN KEY ("id_fisioterapeuta") REFERENCES "fisioterapeutas"("id_fisioterapeuta") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_id_paciente_fkey" FOREIGN KEY ("id_paciente") REFERENCES "pacientes"("id_paciente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_id_fisioterapeuta_fkey" FOREIGN KEY ("id_fisioterapeuta") REFERENCES "fisioterapeutas"("id_fisioterapeuta") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_id_agendamento_fkey" FOREIGN KEY ("id_agendamento") REFERENCES "agendamentos"("id_agendamento") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_id_fisioterapeuta_fkey" FOREIGN KEY ("id_fisioterapeuta") REFERENCES "fisioterapeutas"("id_fisioterapeuta") ON DELETE RESTRICT ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('PACIENTE', 'FISIOTERAPEUTA', 'ADMIN');

-- CreateTable
CREATE TABLE "usuarios" (
    "id_usuario" SERIAL NOT NULL,
    "clerk_id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "telefone" TEXT,
    "id_endereco" INTEGER,
    "role" "UserRole" NOT NULL DEFAULT 'PACIENTE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "enderecos" (
    "id_endereco" SERIAL NOT NULL,
    "pais" TEXT NOT NULL DEFAULT 'Brasil',
    "estado" TEXT NOT NULL,
    "cidade" TEXT NOT NULL,
    "rua" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "bairro" TEXT NOT NULL,
    "cep" TEXT NOT NULL,
    "complemento" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,

    CONSTRAINT "enderecos_pkey" PRIMARY KEY ("id_endereco")
);

-- CreateTable
CREATE TABLE "fisioterapeutas" (
    "id_fisioterapeuta" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "crefito" TEXT NOT NULL,
    "valor_atendimento" DECIMAL(10,2),
    "raio_atendimento" INTEGER,
    "especialidade" TEXT,

    CONSTRAINT "fisioterapeutas_pkey" PRIMARY KEY ("id_fisioterapeuta")
);

-- CreateTable
CREATE TABLE "pacientes" (
    "id_paciente" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "cpf" TEXT,
    "convenio" TEXT,
    "descricao" TEXT,

    CONSTRAINT "pacientes_pkey" PRIMARY KEY ("id_paciente")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_clerk_id_key" ON "usuarios"("clerk_id");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "fisioterapeutas_id_usuario_key" ON "fisioterapeutas"("id_usuario");

-- CreateIndex
CREATE UNIQUE INDEX "fisioterapeutas_crefito_key" ON "fisioterapeutas"("crefito");

-- CreateIndex
CREATE UNIQUE INDEX "pacientes_id_usuario_key" ON "pacientes"("id_usuario");

-- CreateIndex
CREATE UNIQUE INDEX "pacientes_cpf_key" ON "pacientes"("cpf");

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_id_endereco_fkey" FOREIGN KEY ("id_endereco") REFERENCES "enderecos"("id_endereco") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fisioterapeutas" ADD CONSTRAINT "fisioterapeutas_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuarios"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pacientes" ADD CONSTRAINT "pacientes_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuarios"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

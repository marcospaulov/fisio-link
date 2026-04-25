export enum DiaSemana {
    SEGUNDA = "SEGUNDA",
    TERCA = "TERCA",
    QUARTA = "QUARTA",
    QUINTA = "QUINTA",
    SEXTA = "SEXTA",
    SABADO = "SABADO",
    DOMINGO = "DOMINGO",
}

export interface Disponibilidade {
    idDisponibilidade: number;
    idFisioterapeuta: number;
    diaSemana: DiaSemana;
    horaInicio: string; // HH:mm
    horaFim: string; // HH:mm
    createdAt: string;
    updatedAt: string;
}

export type CreateDisponibilidadeDto = {
    diaSemana: DiaSemana;
    horaInicio: string;
    horaFim: string;
};

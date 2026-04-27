export enum StatusAgendamento {
    PENDENTE = "PENDENTE",
    CONFIRMADO = "CONFIRMADO",
    CANCELADO = "CANCELADO",
    CONCLUIDO = "CONCLUIDO",
    EXPIRADO = "EXPIRADO",
}

export type CreateAgendamentoDto = {
    idFisioterapeuta: number;
    dataHora: string; // ISO 8601
    observacoes?: string;
};

export type UpdateStatusAgendamentoDto = {
    status: "CONFIRMADO" | "CANCELADO" | "CONCLUIDO";
};

export type CreateAvaliacaoDto = {
    idAgendamento: number;
    nota: number;
    comentario?: string;
};

export interface AvaliacaoAgendamento {
    idAvaliacao: number;
    nota: number;
    comentario?: string;
    createdAt?: string;
}

export interface Agendamento {
    idAgendamento: number;
    idPaciente: number;
    idFisioterapeuta: number;
    dataHora: string;
    status: StatusAgendamento;
    observacoes?: string;
    expiresAt?: string;
    createdAt: string;
    updatedAt: string;
    paciente?: {
        usuario: {
            nome: string;
            email: string;
            telefone?: string;
        };
    };
    fisioterapeuta?: {
        usuario: {
            nome: string;
            email: string;
            telefone?: string;
        };
    };
    avaliacao?: AvaliacaoAgendamento;
}

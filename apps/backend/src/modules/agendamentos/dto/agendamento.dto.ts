export type CreateAgendamentoDto = {
  idFisioterapeuta: number;
  dataHora: string; // ISO 8601: "2026-05-10T09:00:00"
  observacoes?: string;
};

export type UpdateStatusAgendamentoDto = {
  status: 'CONFIRMADO' | 'CANCELADO' | 'CONCLUIDO';
};

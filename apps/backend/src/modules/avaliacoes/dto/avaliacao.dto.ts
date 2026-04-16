export type CreateAvaliacaoDto = {
  idAgendamento: number;
  nota: number; // 1–5
  comentario?: string;
};

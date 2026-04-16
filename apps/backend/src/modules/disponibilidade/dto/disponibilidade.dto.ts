export type DiaSemana =
  | 'SEGUNDA'
  | 'TERCA'
  | 'QUARTA'
  | 'QUINTA'
  | 'SEXTA'
  | 'SABADO'
  | 'DOMINGO';

export type CreateDisponibilidadeDto = {
  diaSemana: DiaSemana;
  horaInicio: string; // "08:00"
  horaFim: string; // "17:00"
};

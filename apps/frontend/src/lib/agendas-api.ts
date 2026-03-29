import { apiGet, apiPatch, apiPost } from './api';

export type AgendaStatus = 'SOLICITADO' | 'CONFIRMADO' | 'CONCLUIDO' | 'CANCELADO';
export type StatusPagamento = 'PENDENTE' | 'APROVADO' | 'ESTORNADO';

export interface UsuarioResumo {
  id: string;
  nome: string;
}

export interface AgendaResumo {
  id: string;
  status: AgendaStatus;
  descricaoAtendimento?: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  cancelamentoMotivo?: string;
  paciente: {
    id: string;
    usuario: UsuarioResumo;
  };
  fisioterapeuta: {
    id: string;
    especializacao?: string;
    usuario: UsuarioResumo;
  };
  atendimento?: {
    id: string;
    valor: number;
    aprovado?: boolean;
    statusPagamento: StatusPagamento;
    observacoes?: string;
    realizadoEm?: string;
    avaliacao?: {
      id: string;
      nota: number;
      descricao?: string;
      createdAt: string;
    };
  };
}

export interface CreateAgendaPayload {
  fisioterapeutaId: string;
  enderecoId?: string;
  descricaoAtendimento?: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  origemEnderecoSnapshot?: Record<string, unknown>;
}

export interface CancelAgendaPayload {
  motivo: string;
}

export interface ConcludeAgendaPayload {
  valor: number;
  observacoes?: string;
  aprovado?: boolean;
  statusPagamento?: StatusPagamento;
}

export interface CreateAvaliacaoPayload {
  nota: number;
  descricao?: string;
}

export const agendasApi = {
  listMine(token: string) {
    return apiGet<AgendaResumo[]>('/agendas/mine', token);
  },

  createAgenda(payload: CreateAgendaPayload, token: string) {
    return apiPost<AgendaResumo, CreateAgendaPayload>('/agendas', payload, token);
  },

  confirmAgenda(agendaId: string, token: string) {
    return apiPatch<AgendaResumo, Record<string, never>>(`/agendas/${agendaId}/confirm`, {}, token);
  },

  cancelAgenda(agendaId: string, payload: CancelAgendaPayload, token: string) {
    return apiPatch<AgendaResumo, CancelAgendaPayload>(`/agendas/${agendaId}/cancel`, payload, token);
  },

  concludeAgenda(agendaId: string, payload: ConcludeAgendaPayload, token: string) {
    return apiPatch<{ agenda: AgendaResumo; atendimento: AgendaResumo['atendimento'] }, ConcludeAgendaPayload>(
      `/agendas/${agendaId}/conclude`,
      payload,
      token,
    );
  },

  createAvaliacao(agendaId: string, payload: CreateAvaliacaoPayload, token: string) {
    return apiPost<NonNullable<AgendaResumo['atendimento']>['avaliacao'], CreateAvaliacaoPayload>(
      `/agendas/${agendaId}/avaliacoes`,
      payload,
      token,
    );
  },
};

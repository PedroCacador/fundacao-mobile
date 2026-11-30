import type { StatusUtilizacao } from './Utilization';

export interface ResgateQr {
  id: number;
  status: StatusUtilizacao;
  token_qrcode: string;
  codigo_validacao?: string | null;
  data_solicitacao: string;
  data_expiracao?: string | null;
  segundos_restantes?: number;
  beneficio_id?: number | null;
  beneficio_nome?: string | null;
}

export type SituacaoQr = 'VALIDO' | 'EXPIRADO' | Exclude<StatusUtilizacao, 'PENDENTE'>;

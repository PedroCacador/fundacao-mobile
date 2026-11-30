import type { ResgateQr, SituacaoQr } from '../models/QrCode';
import type { StatusUtilizacao } from '../models/Utilization';

type PrazoDoResgate = Pick<ResgateQr, 'segundos_restantes' | 'data_solicitacao' | 'data_expiracao'>;

export function lerDataHoraApi(texto: string) {
  return new Date(texto.includes('T') ? texto : texto.replace(' ', 'T')).getTime();
}

export function calcularPrazo(resgate: PrazoDoResgate, recebidoEm: number): number | null {
  if (typeof resgate.segundos_restantes === 'number') {
    return recebidoEm + Math.max(0, resgate.segundos_restantes) * 1000;
  }
  if (!resgate.data_expiracao) return null;
  const duracao = lerDataHoraApi(resgate.data_expiracao) - lerDataHoraApi(resgate.data_solicitacao);
  return Number.isFinite(duracao) ? recebidoEm + Math.max(0, duracao) : null;
}

export function segundosRestantes(prazo: number | null, agora: number): number | null {
  if (prazo === null) return null;
  return Math.max(0, Math.ceil((prazo - agora) / 1000));
}

export function formatarTempoRestante(segundos: number) {
  if (segundos < 60) return 'menos de 1min';
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.floor((segundos % 3600) / 60);
  if (horas === 0) return `${minutos}min`;
  return `${horas}h ${String(minutos).padStart(2, '0')}min`;
}

export function situacaoDoQr(status: StatusUtilizacao, restantes: number | null): SituacaoQr {
  if (status !== 'PENDENTE') return status;
  return restantes === 0 ? 'EXPIRADO' : 'VALIDO';
}

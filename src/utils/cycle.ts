import { Beneficio } from '../models/Benefit';
import { Utilizacao } from '../models/Utilization';

type RegraCiclo = Pick<
  Beneficio,
  | 'tipo_janela'
  | 'unidade_ciclo'
  | 'dia_reset'
  | 'intervalo_valor'
  | 'intervalo_unidade'
  | 'referencia_contagem'
>;

export interface Ciclo {
  inicio: Date;
  fim: Date | null;
}

export type SituacaoUso = 'DISPONIVEL' | 'PENDENTE' | 'ESGOTADO';

export interface UsoDoCiclo {
  limite: number;
  usados: number;
  emAndamento: number;
  disponiveis: number;
  situacao: SituacaoUso;
  data: Date | null;
  tipoData: 'RENOVA' | 'LIBERA';
}

const UM_DIA = 86_400_000;
const FUSO_HORAS = -3;

export function agoraNoFuso(instante = Date.now()) {
  return new Date(instante + FUSO_HORAS * 3_600_000);
}

export function lerDataHoraFuso(texto: string) {
  return new Date(`${texto.slice(0, 19).replace(' ', 'T')}Z`);
}

function ultimoDia(ano: number, mes: number) {
  return new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
}

function dataDoDia(ano: number, mes: number, dia: number) {
  const primeiro = new Date(Date.UTC(ano, mes, 1));
  const a = primeiro.getUTCFullYear();
  const m = primeiro.getUTCMonth();
  return new Date(Date.UTC(a, m, Math.min(dia, ultimoDia(a, m))));
}

function somarMeses(data: Date, meses: number) {
  const nova = dataDoDia(data.getUTCFullYear(), data.getUTCMonth() + meses, data.getUTCDate());
  nova.setUTCHours(data.getUTCHours(), data.getUTCMinutes(), data.getUTCSeconds());
  return nova;
}

function somarIntervalo(data: Date, valor: number, unidade: 'DIA' | 'MES') {
  return unidade === 'MES' ? somarMeses(data, valor) : new Date(data.getTime() + valor * UM_DIA);
}

function cicloCalendario(regra: RegraCiclo, momento: Date): Ciclo {
  const reset = regra.dia_reset
    ? lerDataHoraFuso(`${regra.dia_reset.slice(0, 10)} 00:00:00`)
    : null;
  const ano = momento.getUTCFullYear();
  const mes = momento.getUTCMonth();

  if (regra.unidade_ciclo === 'SEMANA') {
    const diaSemana = reset ? reset.getUTCDay() : 1;
    const hoje = new Date(Date.UTC(ano, mes, momento.getUTCDate()));
    const voltar = (hoje.getUTCDay() - diaSemana + 7) % 7;
    const inicio = new Date(hoje.getTime() - voltar * UM_DIA);
    return { inicio, fim: new Date(inicio.getTime() + 7 * UM_DIA) };
  }

  if (regra.unidade_ciclo === 'ANO') {
    const mesReset = reset ? reset.getUTCMonth() : 0;
    const diaReset = reset ? reset.getUTCDate() : 1;
    let inicio = dataDoDia(ano, mesReset, diaReset);
    if (inicio > momento) inicio = dataDoDia(ano - 1, mesReset, diaReset);
    return { inicio, fim: dataDoDia(inicio.getUTCFullYear() + 1, mesReset, diaReset) };
  }

  const diaReset = reset ? reset.getUTCDate() : 1;
  let inicio = dataDoDia(ano, mes, diaReset);
  if (inicio > momento) inicio = dataDoDia(ano, mes - 1, diaReset);
  return { inicio, fim: dataDoDia(inicio.getUTCFullYear(), inicio.getUTCMonth() + 1, diaReset) };
}

function cicloMovel(regra: RegraCiclo, momento: Date, admissao?: string | null): Ciclo {
  const valor = regra.intervalo_valor ?? 1;
  const unidade = regra.intervalo_unidade ?? 'DIA';

  if (regra.referencia_contagem === 'DATA_ADMISSAO_COLABORADOR' && admissao) {
    let inicio = lerDataHoraFuso(`${admissao.slice(0, 10)} 00:00:00`);
    if (inicio > momento) return { inicio, fim: null };
    let proximo = somarIntervalo(inicio, valor, unidade);
    while (proximo <= momento) {
      inicio = proximo;
      proximo = somarIntervalo(inicio, valor, unidade);
    }
    return { inicio, fim: proximo };
  }

  const inicio =
    unidade === 'MES' ? somarMeses(momento, -valor) : new Date(momento.getTime() - valor * UM_DIA);
  return { inicio, fim: null };
}

export function cicloAtual(regra: RegraCiclo, momento: Date, admissao?: string | null): Ciclo {
  return regra.tipo_janela === 'CALENDARIO_FIXO'
    ? cicloCalendario(regra, momento)
    : cicloMovel(regra, momento, admissao);
}

export function resumirUsos(
  beneficio: Beneficio,
  utilizacoes: Utilizacao[],
  momento: Date,
  admissao?: string | null,
): UsoDoCiclo {
  const ciclo = cicloAtual(beneficio, momento, admissao);
  const contados = utilizacoes
    .filter((utilizacao) => {
      if (utilizacao.beneficio_id !== beneficio.id) return false;
      if (lerDataHoraFuso(utilizacao.data_solicitacao) < ciclo.inicio) return false;
      return utilizacao.status === 'APROVADA' || utilizacao.status === 'PENDENTE';
    })
    .sort((a, b) => a.data_solicitacao.localeCompare(b.data_solicitacao));

  const limite = beneficio.quantidade_maxima_utilizacoes;
  const emAndamento = contados.filter((utilizacao) => utilizacao.status === 'PENDENTE').length;
  const usados = contados.length - emAndamento;
  const disponiveis = Math.max(0, limite - contados.length);
  const situacao: SituacaoUso =
    emAndamento > 0 ? 'PENDENTE' : disponiveis === 0 ? 'ESGOTADO' : 'DISPONIVEL';

  if (beneficio.tipo_janela === 'CALENDARIO_FIXO') {
    return {
      limite,
      usados,
      emAndamento,
      disponiveis,
      situacao,
      data: ciclo.fim,
      tipoData: 'RENOVA',
    };
  }

  let data: Date | null = null;
  if (contados.length > 0) {
    if (ciclo.fim) {
      data = ciclo.fim;
    } else {
      const valor = beneficio.intervalo_valor ?? 1;
      const unidade = beneficio.intervalo_unidade ?? 'DIA';
      data = somarIntervalo(lerDataHoraFuso(contados[0].data_solicitacao), valor, unidade);
    }
  }
  return { limite, usados, emAndamento, disponiveis, situacao, data, tipoData: 'LIBERA' };
}

export function formatarDataFuso(data: Date) {
  const dia = String(data.getUTCDate()).padStart(2, '0');
  const mes = String(data.getUTCMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${data.getUTCFullYear()}`;
}

export function diasAteFuso(data: Date, momento: Date) {
  const hoje = Date.UTC(momento.getUTCFullYear(), momento.getUTCMonth(), momento.getUTCDate());
  const alvo = Date.UTC(data.getUTCFullYear(), data.getUTCMonth(), data.getUTCDate());
  return Math.round((alvo - hoje) / UM_DIA);
}

export function descreverQuantosDias(data: Date, momento: Date) {
  const dias = diasAteFuso(data, momento);
  if (dias <= 0) return 'hoje';
  if (dias === 1) return 'amanhã';
  return `em ${dias} dias`;
}

export function descreverData(uso: UsoDoCiclo, momento: Date, comDias: boolean) {
  if (!uso.data) return null;
  const rotulo =
    uso.situacao === 'ESGOTADO' && uso.tipoData === 'RENOVA'
      ? 'Volta a ficar disponível em'
      : uso.tipoData === 'RENOVA'
        ? 'Renova em'
        : 'Próximo uso liberado em';
  const dias = comDias ? ` (${descreverQuantosDias(uso.data, momento)})` : '';
  return `${rotulo} ${formatarDataFuso(uso.data)}${dias}`;
}

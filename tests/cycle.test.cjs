const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fonte } = require('./helpers/runtime.cjs');
const { cicloAtual, resumirUsos, descreverData, formatarDataFuso, lerDataHoraFuso } =
  fonte('utils/cycle.ts');

const momento = lerDataHoraFuso('2026-11-28 15:00:00');

function beneficio(extra = {}) {
  return {
    id: 1,
    nome: 'Desconto em farmácia',
    quantidade_maxima_utilizacoes: 4,
    tipo_janela: 'CALENDARIO_FIXO',
    unidade_ciclo: 'MES',
    dia_reset: null,
    intervalo_valor: null,
    intervalo_unidade: null,
    referencia_contagem: null,
    ...extra,
  };
}

function uso(id, status, data, extra = {}) {
  return { id, status, beneficio_id: 1, data_solicitacao: data, ...extra };
}

test('ciclo mensal vai do dia 1 ao dia 1 do mês seguinte', () => {
  const ciclo = cicloAtual(beneficio(), momento);
  assert.equal(formatarDataFuso(ciclo.inicio), '01/11/2026');
  assert.equal(formatarDataFuso(ciclo.fim), '01/12/2026');
});

test('dia de reset 31 cai no último dia dos meses curtos', () => {
  const ciclo = cicloAtual(
    beneficio({ dia_reset: '2026-01-31' }),
    lerDataHoraFuso('2027-02-10 10:00:00'),
  );
  assert.equal(formatarDataFuso(ciclo.inicio), '31/01/2027');
  assert.equal(formatarDataFuso(ciclo.fim), '28/02/2027');
});

test('conta aprovadas e pendentes do ciclo e ignora as de fora e as reprovadas', () => {
  const resultado = resumirUsos(
    beneficio(),
    [
      uso(1, 'APROVADA', '2026-11-03 10:00:00'),
      uso(2, 'PENDENTE', '2026-11-28 14:00:00'),
      uso(3, 'APROVADA', '2026-10-30 10:00:00'),
      uso(4, 'REPROVADA', '2026-11-05 10:00:00'),
      uso(5, 'APROVADA', '2026-11-10 10:00:00', { beneficio_id: 2 }),
    ],
    momento,
  );
  assert.deepEqual(
    { ...resultado, data: formatarDataFuso(resultado.data) },
    {
      limite: 4,
      usados: 1,
      emAndamento: 1,
      disponiveis: 2,
      situacao: 'PENDENTE',
      data: '01/12/2026',
      tipoData: 'RENOVA',
    },
  );
});

test('esgotado no calendário fixo diz quando volta', () => {
  const resultado = resumirUsos(
    beneficio({ quantidade_maxima_utilizacoes: 1 }),
    [uso(1, 'APROVADA', '2026-11-03 10:00:00')],
    momento,
  );
  assert.equal(resultado.situacao, 'ESGOTADO');
  assert.equal(
    descreverData(resultado, momento, true),
    'Volta a ficar disponível em 01/12/2026 (em 3 dias)',
  );
});

test('disponível no calendário fixo mostra a renovação', () => {
  const resultado = resumirUsos(beneficio(), [], momento);
  assert.equal(resultado.situacao, 'DISPONIVEL');
  assert.equal(descreverData(resultado, momento, false), 'Renova em 01/12/2026');
});

test('janela móvel libera o próximo uso a partir do uso mais antigo', () => {
  const regra = beneficio({
    quantidade_maxima_utilizacoes: 1,
    tipo_janela: 'JANELA_MOVEL',
    unidade_ciclo: null,
    intervalo_valor: 30,
    intervalo_unidade: 'DIA',
    referencia_contagem: 'ULTIMA_UTILIZACAO',
  });
  const resultado = resumirUsos(regra, [uso(1, 'APROVADA', '2026-11-12 09:00:00')], momento);
  assert.equal(resultado.situacao, 'ESGOTADO');
  assert.equal(
    descreverData(resultado, momento, true),
    'Próximo uso liberado em 12/12/2026 (em 14 dias)',
  );
  const antigo = resumirUsos(regra, [uso(1, 'APROVADA', '2026-10-01 09:00:00')], momento);
  assert.equal(antigo.situacao, 'DISPONIVEL');
  assert.equal(antigo.data, null);
});

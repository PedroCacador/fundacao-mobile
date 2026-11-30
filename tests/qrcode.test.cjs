const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fonte } = require('./helpers/runtime.cjs');

const { calcularPrazo, segundosRestantes, formatarTempoRestante, situacaoDoQr } =
  fonte('utils/qrcode.ts');

test('o prazo usa os segundos restantes calculados pela API', () => {
  const recebidoEm = 1_000_000;
  const prazo = calcularPrazo(
    { data_solicitacao: '2026-11-03 10:00:00', segundos_restantes: 300 },
    recebidoEm,
  );
  assert.equal(prazo, recebidoEm + 300_000);
  assert.equal(segundosRestantes(prazo, recebidoEm), 300);
  assert.equal(segundosRestantes(prazo, recebidoEm + 299_001), 1);
  assert.equal(segundosRestantes(prazo, recebidoEm + 400_000), 0);
  assert.equal(segundosRestantes(null, recebidoEm), null);
});

test('sem os segundos da API, o prazo usa a duração entre solicitação e expiração', () => {
  const recebidoEm = 1_000_000;
  const resgate = {
    data_solicitacao: '2026-11-03 10:00:00',
    data_expiracao: '2026-11-03 10:05:00',
  };
  assert.equal(calcularPrazo(resgate, recebidoEm), recebidoEm + 300_000);
  assert.equal(calcularPrazo({ ...resgate, data_expiracao: null }, recebidoEm), null);
});

test('mostra o tempo que falta em horas e minutos', () => {
  assert.equal(formatarTempoRestante(10_799), '2h 59min');
  assert.equal(formatarTempoRestante(10_800), '3h 00min');
  assert.equal(formatarTempoRestante(3_900), '1h 05min');
  assert.equal(formatarTempoRestante(1_500), '25min');
  assert.equal(formatarTempoRestante(59), 'menos de 1min');
});

test('a situação respeita o status da API e só expira quando o prazo acaba', () => {
  assert.equal(situacaoDoQr('PENDENTE', 10), 'VALIDO');
  assert.equal(situacaoDoQr('PENDENTE', null), 'VALIDO');
  assert.equal(situacaoDoQr('PENDENTE', 0), 'EXPIRADO');
  assert.equal(situacaoDoQr('APROVADA', 0), 'APROVADA');
  assert.equal(situacaoDoQr('REPROVADA', 10), 'REPROVADA');
});

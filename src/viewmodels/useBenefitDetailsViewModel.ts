import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useCatalog } from '../context/CatalogContext';
import { Utilizacao } from '../models/Utilization';
import { ApiError } from '../services/api';
import { qrCodeService } from '../services/qrCodeService';
import { utilizationService } from '../services/utilizationService';
import { calcularProximaRenovacao, descreverLimite, descreverValor } from '../utils/benefit';
import { diasAte, formatarData, plural } from '../utils/format';
import { calcularPrazo, segundosRestantes } from '../utils/qrcode';

interface PendenteAtual {
  resgate: Utilizacao;
  prazo: number | null;
}

export function useBenefitDetailsViewModel(beneficioId: number) {
  const { itens, carregando } = useCatalog();
  const [pendente, setPendente] = useState<PendenteAtual | null>(null);
  const [agora, setAgora] = useState(() => Date.now());
  const [confirmacaoAberta, setConfirmacaoAberta] = useState(false);
  const [solicitando, setSolicitando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const montado = useRef(true);

  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);

  const item = useMemo(
    () => itens.find((atual) => atual.beneficio.id === beneficioId) ?? null,
    [itens, beneficioId],
  );

  const detalhes = useMemo(() => {
    if (!item) return null;
    const renovacao = calcularProximaRenovacao(item.beneficio);
    const dias = renovacao ? diasAte(renovacao) : null;
    return {
      valor: descreverValor(item.beneficio),
      limite: descreverLimite(item.beneficio),
      renovacao: renovacao ? formatarData(renovacao) : null,
      emQuantosDias: dias !== null ? `(em ${dias} ${plural(dias, 'dia', 'dias')})` : null,
    };
  }, [item]);

  const carregarPendente = useCallback(async () => {
    try {
      const lista = await utilizationService.listarAguardando();
      const recebidoEm = Date.now();
      const atual =
        lista.find(
          (resgate) => resgate.beneficio_id === beneficioId && resgate.status === 'PENDENTE',
        ) ?? null;
      if (!montado.current) return;
      setPendente(atual ? { resgate: atual, prazo: calcularPrazo(atual, recebidoEm) } : null);
      setAgora(recebidoEm);
    } catch {
      if (montado.current) setPendente(null);
    }
  }, [beneficioId]);

  useFocusEffect(
    useCallback(() => {
      void carregarPendente();
    }, [carregarPendente]),
  );

  const prazo = pendente?.prazo ?? null;
  const restantes = segundosRestantes(prazo, agora);

  useFocusEffect(
    useCallback(() => {
      if (prazo === null) return undefined;
      const relogio = setInterval(() => {
        const momento = Date.now();
        setAgora(momento);
        if (momento >= prazo) void carregarPendente();
      }, 1000);
      return () => clearInterval(relogio);
    }, [prazo, carregarPendente]),
  );

  const abrirConfirmacao = useCallback(() => {
    setErro(null);
    setConfirmacaoAberta(true);
  }, []);
  const fecharConfirmacao = useCallback(() => setConfirmacaoAberta(false), []);

  const solicitar = useCallback(async (): Promise<number | null> => {
    setConfirmacaoAberta(false);
    setSolicitando(true);
    setErro(null);
    try {
      const resgate = await qrCodeService.solicitar(beneficioId);
      return resgate.id;
    } catch (falha) {
      if (montado.current) {
        setErro(
          falha instanceof ApiError ? falha.message : 'Não foi possível solicitar o benefício.',
        );
        void carregarPendente();
      }
      return null;
    } finally {
      if (montado.current) setSolicitando(false);
    }
  }, [beneficioId, carregarPendente]);

  const pendenteValido = pendente !== null && restantes !== 0 ? pendente.resgate : null;

  return {
    item,
    detalhes,
    carregando,
    pendente: pendenteValido,
    restantes: pendenteValido ? restantes : null,
    confirmacaoAberta,
    abrirConfirmacao,
    fecharConfirmacao,
    solicitar,
    solicitando,
    erro,
  };
}

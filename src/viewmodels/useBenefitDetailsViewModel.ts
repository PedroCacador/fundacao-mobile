import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import { ApiError } from '../services/api';
import { qrCodeService } from '../services/qrCodeService';
import { formatarDataFuso } from '../utils/cycle';
import { useBenefitUsage } from './useBenefitUsage';

export function useBenefitDetailsViewModel(beneficioId: number) {
  const { itens, carregando } = useCatalog();
  const usos = useBenefitUsage();
  const [confirmacaoAberta, setConfirmacaoAberta] = useState(false);
  const [solicitando, setSolicitando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const montado = useRef(true);
  const recarregarUsos = usos.recarregar;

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

  const uso = item ? usos.usoDe(item.beneficio) : null;
  const pendente = usos.pendenteDe(beneficioId);
  const esgotado = uso?.situacao === 'ESGOTADO';
  const indisponivelAte = esgotado && uso?.data ? formatarDataFuso(uso.data) : null;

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
        void recarregarUsos();
      }
      return null;
    } finally {
      if (montado.current) setSolicitando(false);
    }
  }, [beneficioId, recarregarUsos]);

  return {
    item,
    carregando,
    uso,
    momento: usos.momento,
    erroUsos: usos.erro,
    tentarUsos: recarregarUsos,
    pendente: pendente?.resgate ?? null,
    restantes: pendente?.restantes ?? null,
    esgotado,
    indisponivelAte,
    confirmacaoAberta,
    abrirConfirmacao,
    fecharConfirmacao,
    solicitar,
    solicitando,
    erro,
  };
}

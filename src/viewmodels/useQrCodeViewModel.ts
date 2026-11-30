import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { ResgateQr } from '../models/QrCode';
import { ApiError } from '../services/api';
import { qrCodeService } from '../services/qrCodeService';
import { calcularPrazo, segundosRestantes, situacaoDoQr } from '../utils/qrcode';

const INTERVALO_STATUS_MS = 5000;

interface QrAtual {
  resgate: ResgateQr;
  prazo: number | null;
}

function mensagemDe(falha: unknown) {
  return falha instanceof ApiError ? falha.message : 'Não foi possível carregar o QR Code.';
}

export function useQrCodeViewModel(utilizacaoId: number) {
  const [qr, setQr] = useState<QrAtual | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [agora, setAgora] = useState(() => Date.now());
  const montado = useRef(false);
  const consultaEmAndamento = useRef(false);

  const buscar = useCallback(
    () =>
      qrCodeService
        .consultar(utilizacaoId)
        .then((resgate) => {
          const recebidoEm = Date.now();
          if (!montado.current) return;
          setQr({ resgate, prazo: calcularPrazo(resgate, recebidoEm) });
          setAgora(recebidoEm);
          setErro(null);
        })
        .catch((falha) => {
          if (montado.current) setErro(mensagemDe(falha));
        })
        .finally(() => {
          if (montado.current) setCarregando(false);
        }),
    [utilizacaoId],
  );

  useEffect(() => {
    montado.current = true;
    void buscar();
    return () => {
      montado.current = false;
    };
  }, [buscar]);

  const carregar = useCallback(() => {
    setCarregando(true);
    setErro(null);
    void buscar();
  }, [buscar]);

  const consultarStatus = useCallback(async () => {
    if (consultaEmAndamento.current) return;
    consultaEmAndamento.current = true;
    try {
      const resgate = await qrCodeService.consultar(utilizacaoId);
      const recebidoEm = Date.now();
      if (montado.current) {
        setQr({ resgate, prazo: calcularPrazo(resgate, recebidoEm) });
        setAgora(recebidoEm);
      }
    } catch {
      return;
    } finally {
      consultaEmAndamento.current = false;
    }
  }, [utilizacaoId]);

  const restantes = segundosRestantes(qr?.prazo ?? null, agora);
  const situacao = qr ? situacaoDoQr(qr.resgate.status, restantes) : null;
  const aguardando = situacao === 'VALIDO';
  const temPrazo = qr !== null && qr.prazo !== null;

  useFocusEffect(
    useCallback(() => {
      if (!aguardando) return undefined;
      setAgora(Date.now());
      const relogio = temPrazo ? setInterval(() => setAgora(Date.now()), 1000) : null;
      const status = setInterval(() => void consultarStatus(), INTERVALO_STATUS_MS);
      const assinatura = AppState.addEventListener('change', (estado) => {
        if (estado !== 'active') return;
        setAgora(Date.now());
        void consultarStatus();
      });
      return () => {
        if (relogio) clearInterval(relogio);
        clearInterval(status);
        assinatura.remove();
      };
    }, [aguardando, temPrazo, consultarStatus]),
  );

  return {
    resgate: qr?.resgate ?? null,
    situacao,
    restantes,
    carregando,
    erro,
    recarregar: carregar,
  };
}

import { useCallback, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useUsuario } from '../context/AuthContext';
import { Beneficio } from '../models/Benefit';
import { Utilizacao } from '../models/Utilization';
import { ApiError } from '../services/api';
import { listarUtilizacoesDesde, utilizationService } from '../services/utilizationService';
import { agoraNoFuso, resumirUsos, UsoDoCiclo } from '../utils/cycle';
import { calcularPrazo, segundosRestantes } from '../utils/qrcode';

const DIAS_DE_HISTORICO = 400;

export interface PendenteDoBeneficio {
  resgate: Utilizacao;
  restantes: number | null;
}

interface Carregado {
  utilizacoes: Utilizacao[];
  pendentes: { resgate: Utilizacao; prazo: number | null }[];
}

function dataInicial() {
  const inicio = agoraNoFuso(Date.now() - DIAS_DE_HISTORICO * 86_400_000);
  return inicio.toISOString().slice(0, 10);
}

export function useBenefitUsage() {
  const usuario = useUsuario();
  const admissao = usuario.colaborador?.data_admissao ?? null;
  const [carregado, setCarregado] = useState<Carregado | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [agora, setAgora] = useState(() => Date.now());
  const versao = useRef(0);

  const carregar = useCallback(async () => {
    const atual = ++versao.current;
    try {
      const [utilizacoes, aguardando] = await Promise.all([
        listarUtilizacoesDesde(dataInicial()),
        utilizationService.listarAguardando(),
      ]);
      const recebidoEm = Date.now();
      if (atual !== versao.current) return;
      setCarregado({
        utilizacoes,
        pendentes: aguardando
          .filter((resgate) => resgate.status === 'PENDENTE')
          .map((resgate) => ({ resgate, prazo: calcularPrazo(resgate, recebidoEm) })),
      });
      setAgora(recebidoEm);
      setErro(null);
    } catch (falha) {
      if (atual !== versao.current) return;
      setErro(falha instanceof ApiError ? falha.message : 'Não foi possível carregar seus usos.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void carregar();
      return () => {
        versao.current += 1;
      };
    }, [carregar]),
  );

  const prazos = useMemo(
    () =>
      (carregado?.pendentes ?? [])
        .map((pendente) => pendente.prazo)
        .filter((prazo): prazo is number => prazo !== null),
    [carregado],
  );

  useFocusEffect(
    useCallback(() => {
      if (prazos.length === 0) return undefined;
      const relogio = setInterval(() => {
        const momento = Date.now();
        setAgora(momento);
        if (prazos.some((prazo) => prazo <= momento)) void carregar();
      }, 1000);
      return () => clearInterval(relogio);
    }, [prazos, carregar]),
  );

  const usoDe = useCallback(
    (beneficio: Beneficio): UsoDoCiclo | null => {
      if (!carregado) return null;
      const momento = agoraNoFuso(agora);
      const ativos = new Set(
        carregado.pendentes
          .filter((pendente) => segundosRestantes(pendente.prazo, agora) !== 0)
          .map((pendente) => pendente.resgate.id),
      );
      const utilizacoes = carregado.utilizacoes
        .filter((utilizacao) => utilizacao.status !== 'PENDENTE' || ativos.has(utilizacao.id))
        .concat(
          carregado.pendentes
            .map((pendente) => pendente.resgate)
            .filter(
              (resgate) =>
                ativos.has(resgate.id) &&
                !carregado.utilizacoes.some((utilizacao) => utilizacao.id === resgate.id),
            ),
        );
      return resumirUsos(beneficio, utilizacoes, momento, admissao);
    },
    [carregado, agora, admissao],
  );

  const pendenteDe = useCallback(
    (beneficioId: number): PendenteDoBeneficio | null => {
      const encontrado = carregado?.pendentes.find(
        (pendente) => pendente.resgate.beneficio_id === beneficioId,
      );
      if (!encontrado) return null;
      const restantes = segundosRestantes(encontrado.prazo, agora);
      if (restantes === 0) return null;
      return { resgate: encontrado.resgate, restantes };
    },
    [carregado, agora],
  );

  return {
    carregando: carregado === null && erro === null,
    erro,
    momento: agoraNoFuso(agora),
    usoDe,
    pendenteDe,
    recarregar: carregar,
  };
}

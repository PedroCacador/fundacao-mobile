import { useCallback, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useUsuario } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { Conveniado } from '../models/Benefit';
import { Campanha } from '../models/Campaign';
import { ItemCampanhaCatalogo } from '../models/Catalog';
import { Utilizacao } from '../models/Utilization';
import { utilizationService } from '../services/utilizationService';
import { resumirCatalogo } from '../utils/benefit';
import { calcularPrazo, segundosRestantes } from '../utils/qrcode';
import { useCampaignCatalog } from './useCampaignCatalog';
export interface CampanhaVigente {
  campanha: Campanha;
  itens: ItemCampanhaCatalogo[];
}
export interface PendenteInicio {
  id: number;
  beneficio: string;
  locais: Conveniado[];
  restantes: number | null;
}
interface PendenteCarregado {
  resgate: Utilizacao;
  prazo: number | null;
}
export function useHomeViewModel() {
  const usuario = useUsuario();
  const { itens, carregando, atualizando, erro, recarregar: recarregarCatalogo } = useCatalog();
  const campanhas = useCampaignCatalog();
  const [carregados, setCarregados] = useState<PendenteCarregado[]>([]);
  const [erroPendentes, setErroPendentes] = useState<string | null>(null);
  const [agora, setAgora] = useState(() => Date.now());
  const montado = useRef(true);
  const carregarPendentes = useCallback(
    () =>
      utilizationService
        .listarAguardando()
        .then((lista) => {
          const recebidoEm = Date.now();
          if (!montado.current) return;
          setCarregados(
            lista
              .filter((resgate) => resgate.status === 'PENDENTE')
              .map((resgate) => ({ resgate, prazo: calcularPrazo(resgate, recebidoEm) })),
          );
          setAgora(recebidoEm);
          setErroPendentes(null);
        })
        .catch((falha) => {
          if (montado.current) {
            setErroPendentes(
              falha instanceof Error
                ? falha.message
                : 'Não foi possível carregar os benefícios pendentes.',
            );
          }
        }),
    [],
  );
  useFocusEffect(
    useCallback(() => {
      montado.current = true;
      void carregarPendentes();
      return () => {
        montado.current = false;
      };
    }, [carregarPendentes]),
  );
  const temPendentes = carregados.length > 0;
  useFocusEffect(
    useCallback(() => {
      if (!temPendentes) return undefined;
      const relogio = setInterval(() => setAgora(Date.now()), 1000);
      return () => clearInterval(relogio);
    }, [temPendentes]),
  );
  const pendentes = useMemo<PendenteInicio[]>(
    () =>
      carregados
        .map(({ resgate, prazo }) => ({
          id: resgate.id,
          beneficio: resgate.beneficio_nome,
          locais:
            itens.find((entrada) => entrada.beneficio.id === resgate.beneficio_id)?.conveniados ??
            [],
          restantes: segundosRestantes(prazo, agora),
        }))
        .filter((pendente) => pendente.restantes !== 0),
    [carregados, itens, agora],
  );
  const resumo = useMemo(() => resumirCatalogo(itens), [itens]);
  const vigentes = useMemo<CampanhaVigente[]>(() => {
    const porCampanha = new Map<number, CampanhaVigente>();
    for (const dados of campanhas.itens) {
      if (dados.situacao !== 'VIGENTE') continue;
      const grupo = porCampanha.get(dados.campanha.id) ?? { campanha: dados.campanha, itens: [] };
      grupo.itens.push(dados);
      porCampanha.set(dados.campanha.id, grupo);
    }
    return Array.from(porCampanha.values()).sort((a, b) =>
      a.campanha.data_fim.localeCompare(b.campanha.data_fim),
    );
  }, [campanhas.itens]);
  const recarregarCampanhas = campanhas.recarregar;
  const recarregar = useCallback(async () => {
    await Promise.all([recarregarCatalogo(), recarregarCampanhas(), carregarPendentes()]);
  }, [recarregarCatalogo, recarregarCampanhas, carregarPendentes]);
  return {
    nome: usuario.nome.trim(),
    resumo,
    carregando,
    atualizando,
    erro,
    recarregar,
    campanhasVigentes: vigentes,
    carregandoCampanhas: campanhas.carregando,
    erroCampanhas: campanhas.erro,
    tentarCampanhas: campanhas.tentarDeNovo,
    pendentes,
    erroPendentes,
    tentarPendentes: carregarPendentes,
  };
}

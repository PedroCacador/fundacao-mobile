import { useCallback, useMemo, useState } from 'react';
import { TODAS_CATEGORIAS } from '../components/common/CategoryFilterModal';
import { useCatalog } from '../context/CatalogContext';
import { BeneficioCatalogo } from '../models/Catalog';
import { beneficiosAtivos, filtrarBeneficios, listarCategorias } from '../utils/benefit';
import { UsoDoCiclo } from '../utils/cycle';
import { useBenefitUsage } from './useBenefitUsage';

export { TODAS_CATEGORIAS };

export interface EntradaBeneficio {
  chave: string;
  catalogo: BeneficioCatalogo;
  uso: UsoDoCiclo | null;
  restantes: number | null;
}

export function useWalletViewModel() {
  const { itens, carregando, atualizando, erro, recarregar: recarregarCatalogo } = useCatalog();
  const usos = useBenefitUsage();
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState(TODAS_CATEGORIAS);
  const [modalFiltroAberto, setModalFiltroAberto] = useState(false);
  const { usoDe, pendenteDe, recarregar: recarregarUsos } = usos;

  const recarregar = useCallback(async () => {
    await Promise.all([recarregarCatalogo(), recarregarUsos()]);
  }, [recarregarCatalogo, recarregarUsos]);

  const ativos = useMemo(() => beneficiosAtivos(itens), [itens]);
  const categorias = useMemo(() => listarCategorias(ativos), [ativos]);

  const lista = useMemo<EntradaBeneficio[]>(() => {
    const filtrados = filtrarBeneficios(
      ativos,
      busca,
      categoria === TODAS_CATEGORIAS ? null : categoria,
    );
    return filtrados.map((catalogo) => ({
      chave: `beneficio-${catalogo.beneficio.id}`,
      catalogo,
      uso: usoDe(catalogo.beneficio),
      restantes: pendenteDe(catalogo.beneficio.id)?.restantes ?? null,
    }));
  }, [ativos, usoDe, pendenteDe, busca, categoria]);

  const abrirModalFiltro = () => setModalFiltroAberto(true);
  const fecharModalFiltro = () => setModalFiltroAberto(false);

  const aplicarFiltroCategoria = (selecionada: string) => {
    setCategoria(selecionada);
    setModalFiltroAberto(false);
  };

  const limparFiltros = () => {
    setCategoria(TODAS_CATEGORIAS);
    setModalFiltroAberto(false);
  };

  return {
    lista,
    busca,
    setBusca,
    buscaAtiva: busca.trim().length > 0,
    categorias,
    categoria,
    filtroAtivo: categoria !== TODAS_CATEGORIAS,
    modalFiltroAberto,
    abrirModalFiltro,
    fecharModalFiltro,
    aplicarFiltroCategoria,
    limparFiltros,
    carregando,
    atualizando,
    erro,
    recarregar,
    momento: usos.momento,
    erroUtilizacoes: usos.erro,
    tentarUtilizacoes: recarregarUsos,
  };
}

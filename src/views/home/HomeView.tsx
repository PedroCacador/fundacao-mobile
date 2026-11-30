import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CampaignCard } from '../../components/campaign/CampaignCard';
import { Screen } from '../../components/common/Screen';
import { SectionHeader } from '../../components/common/SectionHeader';
import { EmptyState, ErrorMessage, Loading } from '../../components/common/StateMessage';
import { SummaryCard } from '../../components/common/SummaryCard';
import { TopBar } from '../../components/common/TopBar';
import { UserGreeting } from '../../components/common/UserGreeting';
import { PendingRedemptionCard } from '../../components/home/PedingRedemptionCard';
import { TabScreenProps } from '../../navigation/types';
import { cores, coresCategoria, espaco, familia, fonte } from '../../theme';
import { useHomeViewModel } from '../../viewmodels/useHomeViewModel';
export default function HomeView({ navigation }: TabScreenProps<'Home'>) {
  const {
    nome,
    resumo,
    carregando,
    atualizando,
    recarregar,
    campanhasVigentes,
    carregandoCampanhas,
    erroCampanhas,
    tentarCampanhas,
    pendentes,
    erroPendentes,
    tentarPendentes,
  } = useHomeViewModel();
  return (
    <Screen atualizando={atualizando} aoAtualizar={recarregar}>
      <TopBar />
      <UserGreeting nome={nome} cargo="" tamanhoFoto={0} compacto />
      <SummaryCard
        titulo="Resumo dos seus benefícios"
        horizontal
        itens={[
          {
            icone: 'gift',
            valor: carregando ? '-' : resumo.disponiveis,
            rotulo: 'benefícios disponíveis',
          },
          {
            icone: 'map-pin',
            valor: carregando ? '-' : resumo.locais,
            rotulo: 'conveniados',
            cor: coresCategoria.verde.cor,
            fundo: coresCategoria.verde.fundo,
          },
        ]}
      />
      {erroPendentes || pendentes.length > 0 ? (
        <View style={styles.secao}>
          <SectionHeader titulo="Benefícios aguardando validação" />
          <Text style={styles.subtitulo}>
            Apresente seu QR Code no estabelecimento para concluir o resgate.
          </Text>
          {erroPendentes ? (
            <ErrorMessage mensagem={erroPendentes} aoTentarDeNovo={tentarPendentes} />
          ) : (
            pendentes.map((pendente) => (
              <PendingRedemptionCard
                key={pendente.id}
                beneficio={pendente.beneficio}
                locais={pendente.locais}
                restantes={pendente.restantes}
                aoExibirQrCode={() => navigation.navigate('QrCode', { utilizacaoId: pendente.id })}
              />
            ))
          )}
        </View>
      ) : null}
      <View style={styles.secao}>
        <SectionHeader titulo="Campanhas e eventos" />
        {carregandoCampanhas ? (
          <Loading texto="Carregando campanhas..." />
        ) : erroCampanhas ? (
          <ErrorMessage mensagem={erroCampanhas} aoTentarDeNovo={tentarCampanhas} />
        ) : campanhasVigentes.length === 0 ? (
          <EmptyState icone="megaphone" titulo="Nenhuma campanha ou evento vigente no momento" />
        ) : (
          campanhasVigentes.map(({ campanha, itens }) => (
            <CampaignCard key={campanha.id} campanha={campanha} itens={itens} />
          ))
        )}
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  subtitulo: {
    marginTop: -espaco.sm,
    marginBottom: espaco.md,
    fontFamily: familia.regular,
    fontSize: fonte.md,
    lineHeight: 18,
    color: cores.textoSecundario,
  },
  secao: {
    marginTop: espaco.sm,
  },
});

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BenefitHero } from '../../components/benefit/BenefitHero';
import { EstablishmentCard } from '../../components/benefit/EstablishmentCard';
import { BackHeader } from '../../components/common/BackHeader';
import { Button } from '../../components/common/Button';
import { Chip } from '../../components/common/Chip';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { Screen } from '../../components/common/Screen';
import { SectionHeader } from '../../components/common/SectionHeader';
import { EmptyState, ErrorMessage, Loading } from '../../components/common/StateMessage';
import { RootScreenProps } from '../../navigation/types';
import { cores, espaco } from '../../theme';
import { formatarTempoRestante } from '../../utils/qrcode';
import { useBenefitDetailsViewModel } from '../../viewmodels/useBenefitDetailsViewModel';

export default function BenefitDetailsView({
  navigation,
  route,
}: RootScreenProps<'BenefitDetails'>) {
  const {
    item,
    detalhes,
    carregando,
    pendente,
    restantes,
    confirmacaoAberta,
    abrirConfirmacao,
    fecharConfirmacao,
    solicitar,
    solicitando,
    erro,
  } = useBenefitDetailsViewModel(route.params.beneficioId);

  if (carregando || !item || !detalhes) {
    return (
      <Screen>
        <BackHeader titulo="Detalhes do Benefício" />
        {carregando ? <Loading /> : <EmptyState icone="gift" titulo="Benefício não encontrado" />}
      </Screen>
    );
  }

  const confirmar = async () => {
    const utilizacaoId = await solicitar();
    if (utilizacaoId !== null) navigation.navigate('QrCode', { utilizacaoId });
  };

  return (
    <Screen>
      <BackHeader titulo="Detalhes do Benefício" />

      <BenefitHero
        item={item}
        pendente={pendente !== null}
        renovacao={detalhes.renovacao}
        emQuantosDias={detalhes.emQuantosDias}
        limite={detalhes.limite}
        valor={detalhes.valor}
      />

      {pendente && restantes !== null ? (
        <View style={styles.prazo}>
          <Chip
            icone="clock"
            texto={`Expira em ${formatarTempoRestante(restantes)}`}
            cor={cores.alerta}
            fundo={cores.alertaFundo}
          />
        </View>
      ) : null}

      {pendente ? (
        <Button
          titulo="Exibir QR Code"
          icone="scan-qr-code"
          aoPressionar={() => navigation.navigate('QrCode', { utilizacaoId: pendente.id })}
          estilo={styles.botao}
        />
      ) : (
        <Button
          titulo="Solicitar uso do benefício"
          icone="scan-qr-code"
          aoPressionar={abrirConfirmacao}
          carregando={solicitando}
          desabilitado={!item.disponivel || item.conveniados.length === 0}
          estilo={styles.botao}
        />
      )}

      {erro ? (
        <View style={styles.erro}>
          <ErrorMessage mensagem={erro} />
        </View>
      ) : null}

      <SectionHeader titulo="Locais conveniados" />
      {item.conveniados.length === 0 ? (
        <EmptyState icone="map-pin" titulo="Nenhum estabelecimento ativo no momento" />
      ) : (
        item.conveniados.map((conveniado) => (
          <EstablishmentCard
            key={conveniado.id}
            conveniado={conveniado}
            aoPressionar={() =>
              navigation.navigate('LocationDetails', { conveniadoId: conveniado.id })
            }
          />
        ))
      )}

      <ConfirmationModal
        aberto={confirmacaoAberta}
        titulo="Confirmar resgate"
        mensagem={`Você vai solicitar o uso de "${item.beneficio.nome}". Em seguida, será gerado um QR Code para apresentar no estabelecimento.`}
        textoConfirmar="Confirmar resgate"
        varianteConfirmar="primaria"
        aoConfirmar={() => void confirmar()}
        aoCancelar={fecharConfirmacao}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  prazo: {
    marginBottom: espaco.md,
  },
  botao: {
    marginBottom: espaco.lg,
  },
  erro: {
    marginBottom: espaco.md,
  },
});

import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Screen } from '../../components/common/Screen';
import { ErrorMessage, Loading } from '../../components/common/StateMessage';
import { QrCodeCard } from '../../components/qrcode/QrCodeCard';
import { QrTips } from '../../components/qrcode/QrTips';
import { RootScreenProps } from '../../navigation/types';
import { useQrCodeViewModel } from '../../viewmodels/useQrCodeViewModel';

export default function QrCodeView({ route }: RootScreenProps<'QrCode'>) {
  const { resgate, situacao, restantes, carregando, erro, recarregar } = useQrCodeViewModel(
    route.params.utilizacaoId,
  );

  return (
    <Screen>
      <PageHeader titulo="QR Code" subtitulo="Apresente no estabelecimento" />
      {resgate && situacao ? (
        <>
          <QrCodeCard
            token={resgate.token_qrcode}
            codigoValidacao={resgate.codigo_validacao}
            titulo={resgate.beneficio_nome ?? 'Benefício solicitado'}
            situacao={situacao}
            restantes={restantes}
          />
          <QrTips />
        </>
      ) : carregando ? (
        <Loading texto="Carregando o QR Code..." />
      ) : erro ? (
        <ErrorMessage mensagem={erro} aoTentarDeNovo={recarregar} />
      ) : null}
    </Screen>
  );
}

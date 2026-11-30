import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Conveniado } from '../../models/Benefit';
import { cores, espaco, familia, fonte, raio, sombra } from '../../theme';
import { formatarTempoRestante } from '../../utils/qrcode';
import { Card } from '../common/Card';
import { Chip } from '../common/Chip';
import { Icone, IconBox } from '../common/Icon';

interface PendingRedemptionCardProps {
  beneficio: string;
  locais: Conveniado[];
  restantes: number | null;
  aoExibirQrCode: () => void;
}
export function PendingRedemptionCard({
  beneficio,
  locais,
  restantes,
  aoExibirQrCode,
}: PendingRedemptionCardProps) {
  return (
    <Card
      estilo={styles.card}
      aoPressionar={aoExibirQrCode}
      rotuloAcessivel={`Exibir QR Code de ${beneficio}`}
    >
      <View style={styles.conteudo}>
        <View style={styles.topo}>
          <IconBox nome="scan-qr-code" tamanho={48} redondo />
          <View style={styles.info}>
            <Text style={styles.rotulo}>RESGATE PENDENTE</Text>
            <Text style={styles.titulo}>{beneficio}</Text>
          </View>
        </View>
        <View style={styles.locais}>
          <View style={styles.locaisCabecalho}>
            <Icone nome="map-pin" tamanho={15} cor={cores.textoSecundario} />
            <Text style={styles.locaisRotulo}>Locais disponíveis</Text>
          </View>
          {locais.length > 0 ? (
            locais.map((local) => (
              <View key={local.id} style={styles.local}>
                <Text style={styles.localNome}>{local.nome_fantasia}</Text>
                <Text style={styles.endereco}>{local.endereco}</Text>
              </View>
            ))
          ) : (
            <Text style={[styles.endereco, styles.local]}>Endereço indisponível</Text>
          )}
        </View>
        <View style={styles.rodape}>
          {restantes !== null ? (
            <Chip
              icone="clock"
              texto={`Expira em ${formatarTempoRestante(restantes)}`}
              cor={cores.alerta}
              fundo={cores.alertaFundo}
            />
          ) : (
            <View />
          )}
          <View style={styles.acao}>
            <Text style={styles.acaoTexto}>Exibir QR Code</Text>
            <Icone nome="chevron-right" tamanho={17} cor={cores.primaria} />
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: espaco.md,
    padding: 0,
    borderColor: cores.bordaAzul,
    ...sombra.card,
  },
  conteudo: {
    gap: espaco.md,
    padding: espaco.lg,
    borderLeftWidth: 4,
    borderLeftColor: cores.primaria,
    borderRadius: raio.lg,
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  rotulo: {
    fontFamily: familia.semi,
    fontSize: fonte.xxs,
    letterSpacing: 0.8,
    color: cores.primariaMedia,
  },
  titulo: {
    fontFamily: familia.titulo,
    fontSize: fonte.lg,
    lineHeight: 21,
    color: cores.texto,
  },
  locais: {
    gap: espaco.xs,
    paddingLeft: 2,
  },
  locaisCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
  },
  locaisRotulo: {
    fontFamily: familia.semi,
    fontSize: fonte.sm,
    color: cores.textoSecundario,
  },
  local: {
    marginLeft: espaco.lg,
    marginTop: espaco.xs,
    gap: 2,
  },
  localNome: {
    fontFamily: familia.medio,
    fontSize: fonte.sm,
    color: cores.texto,
  },
  endereco: {
    fontFamily: familia.regular,
    fontSize: fonte.sm,
    color: cores.textoSecundario,
  },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espaco.sm,
    paddingTop: espaco.md,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  acao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  acaoTexto: {
    fontFamily: familia.semi,
    fontSize: fonte.sm,
    color: cores.primaria,
  },
});

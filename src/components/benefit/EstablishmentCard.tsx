import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Conveniado } from '../../models/Benefit';
import { cores, espaco, familia, fonte } from '../../theme';
import { Card } from '../common/Card';
import { Icone, IconBox } from '../common/Icon';

interface EstablishmentCardProps {
  conveniado: Conveniado;
  aoPressionar: () => void;
}

export function EstablishmentCard({ conveniado, aoPressionar }: EstablishmentCardProps) {
  return (
    <Card
      aoPressionar={aoPressionar}
      estilo={styles.card}
      rotuloAcessivel={conveniado.nome_fantasia}
    >
      <IconBox nome="map-pin" tamanho={40} cor={cores.textoSecundario} />
      <View style={styles.info}>
        <Text style={styles.nome} numberOfLines={1}>
          {conveniado.nome_fantasia}
        </Text>
        <Text style={styles.endereco} numberOfLines={2}>
          {conveniado.endereco}
        </Text>
      </View>
      <Icone nome="chevron-right" tamanho={20} cor={cores.textoSecundario} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    paddingVertical: espaco.md,
    marginBottom: espaco.sm,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  nome: {
    fontFamily: familia.semi,
    fontSize: fonte.base,
    color: cores.texto,
  },
  endereco: {
    fontFamily: familia.regular,
    fontSize: fonte.sm,
    color: cores.textoSecundario,
  },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { cores, espaco, familia, fonte, raio } from '../../theme';
import { IconBox } from '../common/Icon';

export function QrTips() {
  return (
    <View style={styles.dica}>
      <IconBox nome="info" tamanho={36} redondo fundo={cores.superficie} />
      <Text style={styles.texto}>
        <Text style={styles.rotulo}>Dica: </Text>
        Deixe a tela visível e com o brilho no máximo.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dica: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    padding: espaco.md,
    marginBottom: espaco.lg,
    borderRadius: raio.lg,
    backgroundColor: cores.azulSuave,
  },
  texto: {
    flex: 1,
    fontFamily: familia.regular,
    fontSize: fonte.md,
    lineHeight: 18,
    color: cores.textoSecundario,
  },
  rotulo: {
    fontFamily: familia.semi,
    color: cores.texto,
  },
});

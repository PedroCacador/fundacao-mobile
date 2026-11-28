import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { cores, espaco, familia, fonte } from '../../theme';
import { plural } from '../../utils/format';

interface ResultCountProps {
  quantidade: number;
  singular: string;
  pluralTexto: string;
}

export function ResultCount({ quantidade, singular, pluralTexto }: ResultCountProps) {
  return (
    <Text style={styles.contagem}>
      {quantidade} {plural(quantidade, singular, pluralTexto)}
    </Text>
  );
}

const styles = StyleSheet.create({
  contagem: {
    marginBottom: espaco.sm,
    fontSize: fonte.sm,
    fontFamily: familia.semi,
    color: cores.textoSecundario,
  },
});

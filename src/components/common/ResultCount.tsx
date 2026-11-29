import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { cores, familia, fonte } from '../../theme';

interface ResultCountProps {
  quantidade: number;
  singular: string;
  pluralTexto: string;
}

export function ResultCount({
  quantidade,
  singular,
  pluralTexto,
}: ResultCountProps) {
  return (
    <Text style={styles.texto}>
      {quantidade} {quantidade === 1 ? singular : pluralTexto}
    </Text>
  );
}

const styles = StyleSheet.create({
  texto: {
    fontFamily: familia.medio,
    fontSize: fonte.xs,
    color: cores.textoSecundario,
  },
});
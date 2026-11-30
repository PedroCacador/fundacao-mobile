import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { cores, espaco, familia, fonte, raio } from '../../theme';
import { IconBox, NomeIcone } from './Icon';

export interface ItemResumo {
  icone: NomeIcone;
  valor: string | number;
  rotulo: string;
  cor?: string;
  fundo?: string;
  largo?: boolean;
}

interface SummaryCardProps {
  titulo?: string;
  itens: ItemResumo[];
  horizontal?: boolean;
}

export function SummaryCard({ titulo, itens, horizontal = false }: SummaryCardProps) {
  if (horizontal) {
    return (
      <View style={[styles.card, styles.cardHorizontal]}>
        {titulo ? <Text style={[styles.titulo, styles.tituloHorizontal]}>{titulo}</Text> : null}
        <View style={styles.linha}>
          {itens.map((item, indice) => (
            <View key={item.rotulo} style={[styles.itemHorizontal, indice > 0 && styles.divisor]}>
              <IconBox
                nome={item.icone}
                cor={item.cor ?? cores.primaria}
                fundo={item.fundo ?? cores.primariaClara}
                tamanho={38}
                redondo
              />
              <View style={styles.textosHorizontal}>
                <Text style={styles.valorHorizontal} numberOfLines={1}>
                  {item.valor}
                </Text>
                <Text style={styles.rotuloHorizontal}>{item.rotulo}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {titulo ? <Text style={styles.titulo}>{titulo}</Text> : null}
      <View style={styles.linha}>
        {itens.map((item, indice) => (
          <View
            key={item.rotulo}
            style={[styles.item, item.largo && styles.itemLargo, indice > 0 && styles.divisor]}
          >
            <IconBox
              nome={item.icone}
              cor={item.cor ?? cores.primaria}
              fundo={item.fundo ?? cores.primariaClara}
              tamanho={44}
              redondo
            />
            <Text style={styles.valor} numberOfLines={1}>
              {item.valor}
            </Text>
            <Text style={styles.rotulo}>{item.rotulo}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: cores.azulSuave,
    borderRadius: raio.lg,
    borderWidth: 1,
    borderColor: cores.bordaAzul,
    paddingTop: espaco.lg,
    paddingBottom: espaco.lg,
    paddingHorizontal: espaco.sm,
    marginBottom: espaco.lg,
    overflow: 'hidden',
  },
  cardHorizontal: {
    paddingTop: espaco.md,
    paddingBottom: espaco.md,
    paddingHorizontal: espaco.md,
  },
  tituloHorizontal: {
    fontFamily: familia.titulo,
    fontSize: fonte.base,
    marginBottom: espaco.sm,
    marginLeft: 0,
  },
  itemHorizontal: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    paddingHorizontal: espaco.sm,
  },
  textosHorizontal: {
    flex: 1,
  },
  valorHorizontal: {
    fontFamily: familia.titulo,
    fontSize: fonte.xl,
    lineHeight: 22,
    color: cores.texto,
  },
  rotuloHorizontal: {
    fontFamily: familia.regular,
    fontSize: fonte.xs,
    lineHeight: 14,
    color: cores.textoSecundario,
  },
  titulo: {
    fontFamily: familia.semi,
    fontSize: fonte.lg,
    color: cores.texto,
    marginBottom: espaco.md,
    marginLeft: espaco.xs,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 2,
  },
  itemLargo: {
    flex: 1.35,
  },
  divisor: {
    borderLeftWidth: 1,
    borderLeftColor: cores.bordaAzul,
  },
  valor: {
    fontFamily: familia.negrito,
    fontSize: fonte.lg,
    color: cores.texto,
    marginTop: espaco.xs,
  },
  rotulo: {
    fontFamily: familia.regular,
    fontSize: fonte.xs,
    lineHeight: 14,
    color: cores.textoSecundario,
    textAlign: 'center',
  },
});

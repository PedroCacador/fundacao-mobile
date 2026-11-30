import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { cores, espaco, familia, fonte } from '../../theme';
import { UsoDoCiclo } from '../../utils/cycle';
import { plural } from '../../utils/format';
import { Icone } from '../common/Icon';

type Ficha = 'DISPONIVEL' | 'EM_ANDAMENTO' | 'USADO';

function montarFichas(uso: UsoDoCiclo): Ficha[] {
  return [
    ...Array<Ficha>(uso.disponiveis).fill('DISPONIVEL'),
    ...Array<Ficha>(uso.emAndamento).fill('EM_ANDAMENTO'),
    ...Array<Ficha>(Math.max(0, uso.limite - uso.disponiveis - uso.emAndamento)).fill('USADO'),
  ];
}

export function UsageDots({ uso, tamanho = 18 }: { uso: UsoDoCiclo; tamanho?: number }) {
  return (
    <View
      style={styles.linha}
      accessible
      accessibilityLabel={`${uso.disponiveis} de ${uso.limite} usos disponíveis`}
    >
      {montarFichas(uso).map((ficha, indice) => (
        <View
          key={indice}
          style={[
            styles.ficha,
            { width: tamanho, height: tamanho, borderRadius: tamanho / 2 },
            ficha === 'DISPONIVEL' && styles.disponivel,
            ficha === 'EM_ANDAMENTO' && styles.emAndamento,
            ficha === 'USADO' && styles.usado,
          ]}
        >
          {ficha === 'USADO' ? (
            <Icone
              nome="check"
              tamanho={Math.round(tamanho * 0.6)}
              cor={cores.branco}
              espessura={3}
            />
          ) : null}
        </View>
      ))}
    </View>
  );
}

export function UsageText({ uso }: { uso: UsoDoCiclo }) {
  return (
    <Text style={styles.texto}>
      <Text style={styles.textoDisponivel}>
        {`${uso.disponiveis} ${plural(uso.disponiveis, 'disponível', 'disponíveis')}`}
      </Text>
      {uso.emAndamento > 0 ? (
        <Text style={styles.textoAndamento}>{` · ${uso.emAndamento} em andamento`}</Text>
      ) : null}
      {` · ${uso.usados} ${plural(uso.usados, 'usado', 'usados')}`}
    </Text>
  );
}

export function UsageLegend({ uso }: { uso: UsoDoCiclo }) {
  return (
    <View style={styles.legenda}>
      <View style={styles.itemLegenda}>
        <View style={[styles.marca, styles.disponivel]} />
        <Text style={styles.textoLegenda}>disponível</Text>
      </View>
      <View style={styles.itemLegenda}>
        <View style={[styles.marca, styles.usado]} />
        <Text style={styles.textoLegenda}>usado</Text>
      </View>
      {uso.emAndamento > 0 ? (
        <View style={styles.itemLegenda}>
          <View style={[styles.marca, styles.emAndamento]} />
          <Text style={styles.textoLegenda}>em andamento</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  ficha: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disponivel: {
    backgroundColor: cores.primaria,
  },
  emAndamento: {
    backgroundColor: cores.alertaFundo,
    borderWidth: 1.5,
    borderColor: cores.alerta,
  },
  usado: {
    backgroundColor: cores.textoFraco,
    opacity: 0.55,
  },
  texto: {
    fontFamily: familia.regular,
    fontSize: fonte.sm,
    color: cores.textoSecundario,
  },
  textoDisponivel: {
    fontFamily: familia.semi,
    color: cores.primaria,
  },
  textoAndamento: {
    color: cores.alerta,
  },
  legenda: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espaco.md,
  },
  itemLegenda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.xs,
  },
  marca: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  textoLegenda: {
    fontFamily: familia.regular,
    fontSize: fonte.xs,
    color: cores.textoSecundario,
  },
});

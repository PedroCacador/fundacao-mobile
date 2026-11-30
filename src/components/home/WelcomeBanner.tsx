import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { cores, espaco, familia, fonte, raio, sombra } from '../../theme';
import { plural } from '../../utils/format';
import { Icone } from '../common/Icon';

interface WelcomeBannerProps {
  beneficios: number;
  conveniados: number;
  carregando: boolean;
  aoVerBeneficios: () => void;
}

export function WelcomeBanner({
  beneficios,
  conveniados,
  carregando,
  aoVerBeneficios,
}: WelcomeBannerProps) {
  const resumo = carregando
    ? 'Carregando seus benefícios...'
    : `${beneficios} ${plural(beneficios, 'benefício disponível', 'benefícios disponíveis')} em ${conveniados} ${plural(conveniados, 'estabelecimento conveniado', 'estabelecimentos conveniados')}.`;

  return (
    <View style={styles.cartao}>
      <View style={[styles.circulo, styles.circuloTopo]} />
      <View style={[styles.circulo, styles.circuloBase]} />
      <View style={styles.icone}>
        <Icone nome="gift" tamanho={64} cor={cores.brancoTraco} espessura={1.4} />
      </View>
      <Text style={styles.selo}>PARA VOCÊ</Text>
      <Text style={styles.titulo} accessibilityRole="header">
        Seus benefícios estão esperando por você
      </Text>
      <Text style={styles.resumo}>{resumo}</Text>
      <Pressable
        onPress={aoVerBeneficios}
        accessibilityRole="button"
        style={({ pressed }) => [styles.botao, pressed && styles.pressionado]}
      >
        <Text style={styles.botaoTexto}>Ver benefícios</Text>
        <Icone nome="chevron-right" tamanho={18} cor={cores.primaria} espessura={2.2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: {
    padding: espaco.xl,
    marginBottom: espaco.lg,
    borderRadius: raio.lg,
    backgroundColor: cores.primaria,
    overflow: 'hidden',
    ...sombra.destaque,
  },
  circulo: {
    position: 'absolute',
    borderRadius: raio.pilula,
    backgroundColor: cores.brancoFundo,
  },
  circuloTopo: {
    width: 170,
    height: 170,
    top: -50,
    right: -40,
  },
  circuloBase: {
    width: 130,
    height: 130,
    bottom: -60,
    right: 40,
  },
  icone: {
    position: 'absolute',
    top: espaco.xl,
    right: espaco.xl,
  },
  selo: {
    fontFamily: familia.semi,
    fontSize: fonte.xxs,
    letterSpacing: 1.2,
    color: cores.brancoSuave,
  },
  titulo: {
    maxWidth: '78%',
    marginTop: espaco.sm,
    fontFamily: familia.titulo,
    fontSize: fonte.titulo,
    lineHeight: 27,
    color: cores.branco,
  },
  resumo: {
    maxWidth: '85%',
    marginTop: espaco.sm,
    fontFamily: familia.regular,
    fontSize: fonte.md,
    lineHeight: 18,
    color: cores.brancoSuave,
  },
  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: espaco.xs,
    marginTop: espaco.lg,
    paddingVertical: espaco.sm + 2,
    paddingLeft: espaco.lg + 2,
    paddingRight: espaco.md,
    borderRadius: raio.pilula,
    backgroundColor: cores.branco,
  },
  botaoTexto: {
    fontFamily: familia.semi,
    fontSize: fonte.base,
    color: cores.primaria,
  },
  pressionado: {
    opacity: 0.85,
  },
});

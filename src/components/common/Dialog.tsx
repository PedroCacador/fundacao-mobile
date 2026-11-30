import React, { type ReactNode } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { cores, espaco, familia, fonte, raio } from '../../theme';

interface DialogProps {
  aberto: boolean;
  titulo: string;
  mensagem?: string;
  aoFechar: () => void;
  children: ReactNode;
}

export function Dialog({
  aberto,
  titulo,
  mensagem,
  aoFechar,
  children,
}: DialogProps) {
  return (
    <Modal
      visible={aberto}
      transparent
      animationType="fade"
      onRequestClose={aoFechar}
    >
      <View style={styles.fundo}>
        <View
          style={styles.cartao}
          accessibilityViewIsModal
          accessibilityLabel={titulo}
        >
          <Text
            accessibilityRole="header"
            style={styles.titulo}
          >
            {titulo}
          </Text>

          {mensagem ? (
            <Text style={styles.mensagem}>
              {mensagem}
            </Text>
          ) : null}

          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: espaco.xl,
    backgroundColor: cores.sobreposicao,
  },
  cartao: {
    width: '100%',
    maxWidth: 420,
    padding: espaco.xl,
    borderRadius: raio.lg,
    backgroundColor: cores.superficie,
    gap: espaco.md,
  },
  titulo: {
    fontFamily: familia.semi,
    fontSize: fonte.titulo,
    color: cores.texto,
  },
  mensagem: {
    fontFamily: familia.regular,
    fontSize: fonte.base,
    color: cores.textoSecundario,
    lineHeight: 22,
  },
});
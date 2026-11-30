import React from 'react';
import { Button } from './Button';
import { Dialog } from './Dialog';
import type { NomeIcone } from './Icon';

export interface OpcaoDialogo<T extends string> {
  chave: T;
  titulo: string;
  icone: NomeIcone;
}

interface OptionsModalProps<T extends string> {
  aberto: boolean;
  titulo: string;
  mensagem?: string;
  opcoes: OpcaoDialogo<T>[];
  aoEscolher: (chave: T) => void;
  aoCancelar: () => void;
}

export function OptionsModal<T extends string>({
  aberto,
  titulo,
  mensagem,
  opcoes,
  aoEscolher,
  aoCancelar,
}: OptionsModalProps<T>) {
  return (
    <Dialog
      aberto={aberto}
      titulo={titulo}
      mensagem={mensagem}
      aoFechar={aoCancelar}
    >
      {opcoes.map((opcao) => (
        <Button
          key={opcao.chave}
          titulo={opcao.titulo}
          icone={opcao.icone}
          variante="secundaria"
          aoPressionar={() => aoEscolher(opcao.chave)}
        />
      ))}

      <Button
        titulo="Cancelar"
        variante="secundaria"
        aoPressionar={aoCancelar}
      />
    </Dialog>
  );
}
import React from 'react';
import { Button } from './Button';
import { Dialog } from './Dialog';

interface ConfirmationModalProps {
  aberto: boolean;
  titulo: string;
  mensagem: string;
  textoConfirmar?: string;
  varianteConfirmar?: 'primaria' | 'secundaria' | 'perigo';
  aoConfirmar: () => void;
  aoCancelar: () => void;
}

export function ConfirmationModal({
  aberto,
  titulo,
  mensagem,
  textoConfirmar = 'Confirmar',
  varianteConfirmar = 'perigo',
  aoConfirmar,
  aoCancelar,
}: ConfirmationModalProps) {
  return (
    <Dialog aberto={aberto} titulo={titulo} mensagem={mensagem} aoFechar={aoCancelar}>
      <Button titulo="Cancelar" variante="secundaria" aoPressionar={aoCancelar} />
      <Button titulo={textoConfirmar} variante={varianteConfirmar} aoPressionar={aoConfirmar} />
    </Dialog>
  );
}

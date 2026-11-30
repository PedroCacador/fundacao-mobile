import { ResgateQr } from '../models/QrCode';
import { requisitar } from './api';

export const qrCodeService = {
  solicitar(beneficioId: number) {
    return requisitar<ResgateQr>('/resgates', {
      metodo: 'POST',
      corpo: { beneficio_id: beneficioId },
    });
  },

  consultar(id: number) {
    return requisitar<ResgateQr>(`/resgates/${id}`);
  },
};

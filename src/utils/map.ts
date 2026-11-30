import { Linking, Platform } from 'react-native';

export type TipoNavegador = 'google' | 'apple' | 'waze';

export interface UrlsNavegacao {
  google: string;
  apple: string;
  waze: string;
}

export function obterUrlsNavegacao(
  endereco: string
): UrlsNavegacao {
  const enderecoCodificado = encodeURIComponent(
    endereco.trim()
  );

  return {
    google: `https://www.google.com/maps/search/?api=1&query=${enderecoCodificado}`,
    apple:
      Platform.OS === 'ios'
        ? `maps:0,0?q=${enderecoCodificado}`
        : `https://maps.apple.com/?q=${enderecoCodificado}`,
    waze: `https://waze.com/ul?q=${enderecoCodificado}&navigate=yes`,
  };
}

export function obterUrlGeo(endereco: string) {
  return `geo:0,0?q=${encodeURIComponent(endereco.trim())}`;
}

export function sistemaEscolheONavegador() {
  return Platform.OS === 'android';
}

async function abrirUrl(
  url: string,
  reserva: string
): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    try {
      await Linking.openURL(reserva);
      return true;
    } catch {
      return false;
    }
  }
}

export function abrirNoSistema(endereco: string) {
  return abrirUrl(
    obterUrlGeo(endereco),
    obterUrlsNavegacao(endereco).google
  );
}

export function abrirNavegador(
  tipo: TipoNavegador,
  endereco: string
) {
  const urls = obterUrlsNavegacao(endereco);

  return abrirUrl(urls[tipo], urls.google);
}
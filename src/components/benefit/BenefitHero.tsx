import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BeneficioCatalogo } from '../../models/Catalog';
import { cores, espaco, familia, fonte, raio } from '../../theme';
import { estiloCategoria } from '../../utils/category';
import { descreverData, UsoDoCiclo } from '../../utils/cycle';
import { formatarTempoRestante } from '../../utils/qrcode';
import { Card } from '../common/Card';
import { Icone, IconBox } from '../common/Icon';
import { StatusBadge, StatusVisual } from '../common/StatusBadge';
import { UsageDots, UsageLegend } from './UsageDots';

interface BenefitHeroProps {
  item: BeneficioCatalogo;
  uso: UsoDoCiclo | null;
  restantes: number | null;
  momento: Date;
}

const STATUS: Record<UsoDoCiclo['situacao'], StatusVisual> = {
  DISPONIVEL: 'DISPONIVEL',
  PENDENTE: 'RESGATE_PENDENTE',
  ESGOTADO: 'ESGOTADO',
};

export function BenefitHero({ item, uso, restantes, momento }: BenefitHeroProps) {
  const { beneficio, categoria } = item;
  const estilo = estiloCategoria(categoria);
  const data = uso ? descreverData(uso, momento, true) : null;
  const pendente = uso?.situacao === 'PENDENTE' && restantes !== null;

  return (
    <Card estilo={styles.card}>
      <View style={styles.topo}>
        <IconBox nome={estilo.icone} cor={estilo.cor} fundo={estilo.fundo} tamanho={56} />
        <View style={styles.info}>
          {uso ? <StatusBadge status={STATUS[uso.situacao]} ponto /> : null}
          <Text style={styles.titulo}>{beneficio.nome}</Text>
          {beneficio.descricao ? <Text style={styles.descricao}>{beneficio.descricao}</Text> : null}
        </View>
      </View>

      {uso ? (
        <View style={styles.usos}>
          <Text style={styles.rotulo}>Seus usos neste ciclo</Text>
          <View style={styles.linhaFichas}>
            <UsageDots uso={uso} tamanho={uso.limite > 6 ? 16 : 22} />
            <View style={styles.contagem}>
              <Text style={styles.numero}>{`${uso.disponiveis} de ${uso.limite}`}</Text>
              <Text style={styles.numeroRotulo}>usos disponíveis</Text>
            </View>
          </View>
          <UsageLegend uso={uso} />
          {pendente ? (
            <View style={[styles.faixa, styles.faixaAlerta]}>
              <Icone nome="clock" tamanho={16} cor={cores.alerta} />
              <Text style={[styles.faixaTexto, styles.faixaTextoAlerta]}>
                {`Expira em ${formatarTempoRestante(restantes)}`}
              </Text>
            </View>
          ) : data ? (
            <View style={styles.faixa}>
              <Icone nome="calendar" tamanho={16} cor={cores.primaria} />
              <Text style={styles.faixaTexto}>{data}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: espaco.lg,
    padding: espaco.lg,
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  titulo: {
    fontFamily: familia.titulo,
    fontSize: fonte.xl,
    lineHeight: 22,
    color: cores.texto,
  },
  descricao: {
    fontFamily: familia.regular,
    fontSize: fonte.md,
    color: cores.textoSecundario,
  },
  usos: {
    gap: espaco.sm,
    marginTop: espaco.md,
    paddingTop: espaco.md,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  rotulo: {
    fontFamily: familia.medio,
    fontSize: fonte.sm,
    color: cores.textoSecundario,
  },
  linhaFichas: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
  },
  contagem: {
    alignItems: 'flex-end',
  },
  numero: {
    fontFamily: familia.titulo,
    fontSize: fonte.grande,
    lineHeight: 28,
    color: cores.texto,
  },
  numeroRotulo: {
    fontFamily: familia.regular,
    fontSize: fonte.xs,
    color: cores.textoSecundario,
  },
  faixa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    marginTop: espaco.xs,
    paddingVertical: 10,
    paddingHorizontal: espaco.sm,
    borderRadius: raio.sm,
    backgroundColor: cores.azulSuave,
  },
  faixaAlerta: {
    backgroundColor: cores.alertaFundo,
  },
  faixaTexto: {
    flex: 1,
    fontFamily: familia.semi,
    fontSize: fonte.xs,
    color: cores.texto,
  },
  faixaTextoAlerta: {
    color: cores.alerta,
  },
});

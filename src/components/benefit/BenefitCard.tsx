import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BeneficioCatalogo } from '../../models/Catalog';
import { cores, espaco, familia, fonte } from '../../theme';
import { estiloCategoria } from '../../utils/category';
import { descreverData, UsoDoCiclo } from '../../utils/cycle';
import { formatarTempoRestante } from '../../utils/qrcode';
import { Card } from '../common/Card';
import { Icone, IconBox } from '../common/Icon';
import { StatusBadge, StatusVisual } from '../common/StatusBadge';
import { UsageDots, UsageText } from './UsageDots';

interface BenefitCardProps {
  item: BeneficioCatalogo;
  uso: UsoDoCiclo | null;
  restantes: number | null;
  momento: Date;
  aoPressionar: () => void;
}

const STATUS: Record<UsoDoCiclo['situacao'], StatusVisual> = {
  DISPONIVEL: 'DISPONIVEL',
  PENDENTE: 'RESGATE_PENDENTE',
  ESGOTADO: 'ESGOTADO',
};

export function BenefitCard({ item, uso, restantes, momento, aoPressionar }: BenefitCardProps) {
  const { beneficio, categoria } = item;
  const estilo = estiloCategoria(categoria);
  const data = uso ? descreverData(uso, momento, uso.situacao === 'ESGOTADO') : null;

  return (
    <Card aoPressionar={aoPressionar} estilo={styles.card} rotuloAcessivel={beneficio.nome}>
      <View style={styles.topo}>
        <IconBox nome={estilo.icone} cor={estilo.cor} fundo={estilo.fundo} tamanho={44} />
        <View style={styles.info}>
          <Text style={styles.titulo} numberOfLines={2}>
            {beneficio.nome}
          </Text>
          {beneficio.descricao ? (
            <Text style={styles.descricao} numberOfLines={1}>
              {beneficio.descricao}
            </Text>
          ) : null}
        </View>
        <Icone nome="chevron-right" tamanho={20} cor={cores.textoSecundario} />
      </View>

      {uso ? (
        <View style={styles.usos}>
          <View style={styles.linhaFichas}>
            <UsageDots uso={uso} />
            <StatusBadge status={STATUS[uso.situacao]} ponto />
          </View>
          <UsageText uso={uso} />
          {uso.situacao === 'PENDENTE' && restantes !== null ? (
            <View style={styles.data}>
              <Icone nome="clock" tamanho={14} cor={cores.alerta} />
              <Text style={[styles.dataTexto, styles.expira]}>
                {`Expira em ${formatarTempoRestante(restantes)}`}
              </Text>
            </View>
          ) : data ? (
            <View style={styles.data}>
              <Icone nome="calendar" tamanho={14} cor={cores.textoSecundario} />
              <Text style={styles.dataTexto}>{data}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: espaco.md,
    padding: espaco.md,
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  titulo: {
    fontFamily: familia.titulo,
    fontSize: fonte.lg,
    color: cores.texto,
  },
  descricao: {
    fontFamily: familia.regular,
    fontSize: fonte.sm,
    color: cores.textoSecundario,
  },
  usos: {
    gap: 5,
    marginTop: espaco.md,
    paddingTop: espaco.md,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  linhaFichas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espaco.sm,
  },
  data: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dataTexto: {
    fontFamily: familia.regular,
    fontSize: fonte.sm,
    color: cores.textoSecundario,
  },
  expira: {
    fontFamily: familia.semi,
    color: cores.alerta,
  },
});

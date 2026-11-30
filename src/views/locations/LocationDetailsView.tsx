
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BackHeader } from '../../components/common/BackHeader';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Chip } from '../../components/common/Chip';
import { IconBox, Icone } from '../../components/common/Icon';
import {
  OptionsModal,
  type OpcaoDialogo,
} from '../../components/common/OptionsModal';
import { Screen } from '../../components/common/Screen';
import { SectionCard } from '../../components/common/SectionCard';
import {
  EmptyState,
  ErrorMessage,
  Loading,
} from '../../components/common/StateMessage';
import type { RootScreenProps } from '../../navigation/types';
import { cores, espaco, familia, fonte, raio } from '../../theme';
import { categoriasDoConveniado } from '../../utils/benefit';
import { estiloCategoria } from '../../utils/category';
import type { TipoNavegador } from '../../utils/map';
import { useLocationDetailsViewModel } from '../../viewmodels/useLocationDetailsViewModel';

const navegadores: OpcaoDialogo<TipoNavegador>[] = [
  { chave: 'google', titulo: 'Google Maps', icone: 'map-pin' },
  { chave: 'apple', titulo: 'Apple Maps', icone: 'map' },
  { chave: 'waze', titulo: 'Waze', icone: 'navigation' },
];

export default function LocationDetailsView({
  navigation,
  route,
}: RootScreenProps<'LocationDetails'>) {
  const {
    conveniado,
    beneficiosAtivos,
    categorias,
    carregando,
    erro,
    recarregar,
    temEndereco,
    comoChegar,
    escolhaAberta,
    fecharEscolha,
    abrirApp,
    erroMapa,
  } = useLocationDetailsViewModel(route.params.conveniadoId);

  if (carregando) {
    return (
      <Screen>
        <BackHeader titulo="Detalhes do Local" />
        <Loading texto="Carregando detalhes do estabelecimento..." />
      </Screen>
    );
  }

  if (erro || !conveniado) {
    return (
      <Screen>
        <BackHeader titulo="Detalhes do Local" />
        {erro ? (
          <ErrorMessage
            mensagem={erro}
            aoTentarDeNovo={recarregar}
          />
        ) : (
          <EmptyState
            icone="map-pin"
            titulo="Estabelecimento não encontrado"
            texto="O estabelecimento solicitado não foi localizado ou não está mais ativo."
          />
        )}
      </Screen>
    );
  }

  const estiloPrincipal = estiloCategoria(
    categoriasDoConveniado(conveniado)[0] ?? 'Outros'
  );

  return (
    <Screen>
      <BackHeader titulo="Detalhes do Local" />

      <Card estilo={styles.cardPrincipal}>
        <View style={styles.topoPrincipal}>
          <IconBox
            nome={estiloPrincipal.icone}
            cor={estiloPrincipal.cor}
            fundo={estiloPrincipal.fundo}
            tamanho={64}
          />

          <View style={styles.identificacaoTextos}>
            <Text style={styles.nomeFantasia}>
              {conveniado.nome_fantasia}
            </Text>

            {conveniado.razao_social &&
            conveniado.razao_social !== conveniado.nome_fantasia ? (
              <Text style={styles.razaoSocial}>
                {conveniado.razao_social}
              </Text>
            ) : null}

            <View style={styles.badgeAtivo}>
              <View style={styles.pontoVerde} />
              <Text style={styles.textoBadgeAtivo}>
                Estabelecimento Conveniado Ativo
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.divisoria} />

        <View style={styles.linhasInfo}>
          <View style={styles.linhaInfo}>
            <Icone
              nome="map-pin"
              tamanho={18}
              cor={cores.primaria}
            />

            <View style={styles.textosLinha}>
              <Text style={styles.rotuloInfo}>Endereço</Text>
              <Text style={styles.valorInfo}>
                {conveniado.endereco}
              </Text>
            </View>
          </View>

          {conveniado.telefone ? (
            <View style={styles.linhaInfo}>
              <Icone
                nome="phone"
                tamanho={18}
                cor={cores.primaria}
              />

              <View style={styles.textosLinha}>
                <Text style={styles.rotuloInfo}>Telefone</Text>
                <Text style={styles.valorInfo}>
                  {conveniado.telefone}
                </Text>
              </View>
            </View>
          ) : null}
        </View>

        {categorias.length > 0 ? (
          <View style={styles.categorias}>
            {categorias.map((categoria) => {
              const estilo = estiloCategoria(categoria);

              return (
                <Chip
                  key={categoria}
                  texto={categoria}
                  icone={estilo.icone}
                  cor={estilo.cor}
                  fundo={estilo.fundo}
                />
              );
            })}
          </View>
        ) : null}
      </Card>

      <Button
        titulo="Como chegar"
        icone="navigation"
        aoPressionar={() => void comoChegar()}
        desabilitado={!temEndereco}
        estilo={styles.comoChegar}
      />

      {erroMapa ? (
        <View style={styles.erroMapa}>
          <ErrorMessage mensagem={erroMapa} />
        </View>
      ) : null}

      <SectionCard
        icone="gift"
        titulo="Benefícios disponíveis"
        subtitulo="Benefícios ativos que você pode usufruir neste estabelecimento:"
      >
        {beneficiosAtivos.length === 0 ? (
          <EmptyState
            icone="gift"
            titulo="Nenhum benefício ativo"
            texto="No momento não há benefícios ativos associados a este local."
          />
        ) : (
          <View style={styles.listaBeneficios}>
            {beneficiosAtivos.map((beneficio) => (
              <Pressable
                key={beneficio.id}
                onPress={() =>
                  navigation.navigate('BenefitDetails', {
                    beneficioId: beneficio.id,
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={beneficio.nome}
                style={({ pressed }) => [
                  styles.cardBeneficio,
                  pressed && styles.cardPressionado,
                ]}
              >
                <View style={styles.beneficioTextos}>
                  <Text style={styles.beneficioNome}>
                    {beneficio.nome}
                  </Text>

                  {beneficio.descricao ? (
                    <Text
                      style={styles.beneficioDescricao}
                      numberOfLines={2}
                    >
                      {beneficio.descricao}
                    </Text>
                  ) : null}
                </View>

                <Icone
                  nome="chevron-right"
                  tamanho={20}
                  cor={cores.textoFraco}
                />
              </Pressable>
            ))}
          </View>
        )}
      </SectionCard>

      <OptionsModal
        aberto={escolhaAberta}
        titulo="Como chegar"
        mensagem="Escolha o aplicativo para abrir a rota até o estabelecimento."
        opcoes={navegadores}
        aoEscolher={(tipo) => void abrirApp(tipo)}
        aoCancelar={fecharEscolha}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardPrincipal: {
    padding: espaco.xl,
    gap: espaco.md,
    marginBottom: espaco.md,
  },
  topoPrincipal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
  },
  identificacaoTextos: {
    flex: 1,
    gap: 3,
  },
  nomeFantasia: {
    fontFamily: familia.titulo,
    fontSize: fonte.lg,
    color: cores.texto,
  },
  razaoSocial: {
    fontFamily: familia.regular,
    fontSize: fonte.xs,
    color: cores.textoSecundario,
  },
  badgeAtivo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  pontoVerde: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: cores.sucesso,
  },
  textoBadgeAtivo: {
    fontFamily: familia.medio,
    fontSize: fonte.xs,
    color: cores.sucesso,
  },
  divisoria: {
    height: 1,
    backgroundColor: cores.borda,
  },
  linhasInfo: {
    gap: espaco.sm,
  },
  linhaInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espaco.md,
  },
  textosLinha: {
    flex: 1,
  },
  rotuloInfo: {
    fontFamily: familia.regular,
    fontSize: fonte.xxs,
    color: cores.textoSecundario,
  },
  valorInfo: {
    fontFamily: familia.semi,
    fontSize: fonte.sm,
    color: cores.texto,
  },
  categorias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espaco.sm,
  },
  comoChegar: {
    marginBottom: espaco.md,
  },
  erroMapa: {
    marginBottom: espaco.md,
  },
  listaBeneficios: {
    gap: espaco.sm,
  },
  cardBeneficio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    padding: espaco.md,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  cardPressionado: {
    opacity: 0.8,
  },
  beneficioTextos: {
    flex: 1,
    gap: 2,
  },
  beneficioNome: {
    fontFamily: familia.semi,
    fontSize: fonte.base,
    color: cores.texto,
  },
  beneficioDescricao: {
    fontFamily: familia.regular,
    fontSize: fonte.xs,
    color: cores.textoSecundario,
    lineHeight: 16,
  },
});

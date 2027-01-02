import type { Metadata } from 'next';
import '@ln/ui/estilo-ln.css';
import {
  ArticleCard, Botao, BotaoLink, Caixa, CampoTexto, CartaoBento, ChipLink, EstadoErro, EstadoVazio, FormularioEtapas,
  Icone, Indicador, ItemCalendario, LinhaDeIndicadores, Medidor, Painel, Paginacao, Radio, Selecao, Selo, SeloExemplo, SeloLogo,
  Skeleton, StatusCampanha, TituloTela, AvisoAfiliado,
} from '@ln/ui';
import { findModule } from '@/lib/studio/modules';
import { requireModule } from '../../_lib/guard';
import { DemoChips, DemoFeedback, DemoSegmentado } from './Demos';

export const metadata: Metadata = { title: 'Componentes' };
export const dynamic = 'force-dynamic';

// Dados de EXEMPLO só para mostrar os componentes. Nada aqui é publicado.
const EX = { atualizado: '2026-12-16T12:00:00Z' };

function Bloco({ titulo, uso, children }: { titulo: string; uso: string; children: React.ReactNode }) {
  return (
    <Painel titulo={titulo} subtitulo={<code style={{ fontSize: '0.8125rem', overflowWrap: 'anywhere' }}>{uso}</code>} nivel={2}>
      <div className="lnk-pilha">{children}</div>
    </Painel>
  );
}

export default async function CatalogoPage() {
  await requireModule(findModule('catalogo')!);
  // O catálogo segue o tema do Studio inteiro (sol e lua no topo): no escuro escurecem também o menu lateral e a barra de cima.
  const p = 'c';
  return (
    <div data-estilo="ln" style={{ padding: 20, borderRadius: 26, margin: '-8px -8px 0' }}>
      <div className="lnk-pilha" style={{ gap: 20 }}>
        <TituloTela
          titulo="Componentes"
          subtitulo="Formato do estilo Mongarde (Matheus Mongarde, ZapFlow OS, MIT) com as cores do CityNews. Todos os dados desta página são exemplos. Para ver o tema escuro, use a lua no topo do Studio."
        />

        <Bloco titulo="Botões" uso={'<Botao variante="acao|quieto|perigo" icone soIcone carregando disabled>'}>
          <div className="lnk-linha">
            <Botao variante="acao" icone="columns-3">Comparar</Botao>
            <Botao icone="download">Exportar</Botao>
            <Botao variante="perigo" icone="trash-2">Excluir</Botao>
            <Botao soIcone icone="settings">Configurações</Botao>
            <Botao variante="acao" carregando>Salvando</Botao>
            <Botao disabled>Desabilitado</Botao>
            <BotaoLink href="#" icone="external-link">Link com cara de botão</BotaoLink>
          </div>
        </Bloco>

        <Bloco titulo="Chips e abas segmentadas" uso={'<GrupoDeChips legenda opcoes ativos aoAlternar aoLimpar> · <Segmentado abas ativa aoMudar>'}>
          <DemoChips />
          <div className="lnk-linha"><ChipLink href="#" ativo>Com foto</ChipLink><ChipLink href="#">Sem foto</ChipLink></div>
          <DemoSegmentado prefixo={`seg-${p}`} />
        </Bloco>

        <Bloco titulo="Selos" uso={'<Selo tipo="patrocinado|afiliado|estimativa|atualizado" data> · <StatusCampanha status>'}>
          <div className="lnk-linha">
            <Selo tipo="patrocinado" />
            <Selo tipo="afiliado" />
            <Selo tipo="estimativa" />
            <Selo tipo="atualizado" data={EX.atualizado} />
            <SeloExemplo />
          </div>
          <div className="lnk-linha">
            <StatusCampanha status="ativa" />
            <StatusCampanha status="prevista" />
            <StatusCampanha status="encerrada" />
          </div>
          <p className="lnk-linha" style={{ margin: 0 }}><a href="#">Abrir anúncio</a><AvisoAfiliado /></p>
        </Bloco>

        <Bloco titulo="Selo de logo" uso={'<SeloLogo nome src tamanho="padrao|grande">'}>
          <div className="lnk-linha" style={{ gap: 16 }}>
            <SeloLogo nome="Órgão Exemplo" src="/icon.svg" /><span>Com arquivo aprovado (40 px)</span>
            <SeloLogo nome="Órgão Exemplo" src="/icon.svg" tamanho="grande" /><span>64 px</span>
            <SeloLogo nome="Entidade Exemplo" /><span>Monograma (sem arquivo oficial)</span>
            <SeloLogo nome="Entidade Exemplo" tamanho="grande" />
          </div>
        </Bloco>

        <Bloco titulo="Indicadores e cartões bento" uso={'<LinhaDeIndicadores><Indicador rotulo valor contexto icone variacao href carregando>'}>
          <LinhaDeIndicadores rotulo="Indicadores de exemplo">
            <Indicador rotulo="Fontes ativas" valor="16" contexto="em 12 editorias" icone="award" />
            <Indicador rotulo="Matérias no mês" valor="120" contexto="publicadas" icone="history" variacao={{ sentido: 'sobe', texto: '4 a mais que em novembro' }} />
            <Indicador rotulo="Anúncios no ar" valor="7" contexto="agora" icone="calendar-clock" href="#" />
            <Indicador rotulo="Sem dado" valor={null} icone="gauge" />
            <Indicador rotulo="Carregando" carregando icone="loader-circle" />
          </LinhaDeIndicadores>
          <div className="lnk-bento">
            <CartaoBento><strong>Cartão bento</strong><span className="lnk-campo__ajuda">Resumo com seta para abrir outra tela.</span></CartaoBento>
            <CartaoBento><Medidor valor={0.62} rotulo="Dias desde o último evento (exemplo)" inicio="0 dias" fim="intervalo típico: 45 dias" /><Selo tipo="estimativa" /></CartaoBento>
          </div>
        </Bloco>

        <Bloco titulo="Item de calendário" uso={'<ItemCalendario data titulo href meta logo>'}>
          <ItemCalendario data="2027-01-10" titulo="Exemplo: feira agropecuária em Cuiabá" href="#" logo={<SeloLogo nome="Exemplo" />} meta={<><StatusCampanha status="ativa" /><span>termina em 2 dias</span><Selo tipo="patrocinado" /></>} />
          <ItemCalendario data="2027-02-03" titulo="Exemplo: audiência pública na Assembleia" href="#" meta={<><StatusCampanha status="prevista" /><span>começa em 3 semanas</span></>} />
          <ItemCalendario data="2026-11-20" titulo="Exemplo: corrida de rua em Várzea Grande" href="#" meta={<StatusCampanha status="encerrada" />} />
        </Bloco>

        <Bloco titulo="Card de notícia (3 variações)" uso={'<ArticleCard size="lg|md|compact">'}>
          <div className="lnk-pilha">
            <ArticleCard size="lg" title="Exemplo de destaque com resumo" href="#" excerpt="Resumo curto de exemplo para mostrar a variação de destaque." publishedAt={EX.atualizado} readingMinutes={3} />
            <div className="lnk-bento">
              <ArticleCard size="md" title="Exemplo de card padrão" href="#" excerpt="Resumo de exemplo." publishedAt={EX.atualizado} readingMinutes={2} />
              <ArticleCard size="compact" title="Exemplo de card compacto" href="#" publishedAt={EX.atualizado} />
            </div>
          </div>
        </Bloco>

        <Bloco titulo="Painel, estados vazio, carregando e erro" uso={'<Painel titulo subtitulo icone acoes> · <EstadoVazio> · <Skeleton> · <EstadoErro href>'}>
          <Painel titulo="Painel de exemplo" subtitulo="Cabeçalho com ícone, título, subtítulo e ações" icone="award" acoes={<Botao icone="plus">Novo</Botao>} nivel={3}>
            <EstadoVazio titulo="Nenhum evento ainda" acao={<Botao variante="acao" icone="plus">Cadastrar evento</Botao>}>Cadastre o primeiro evento para ele aparecer aqui.</EstadoVazio>
          </Painel>
          <Skeleton linhas={3} />
          <EstadoErro href="/studio/catalogo">Não foi possível carregar os eventos agora.</EstadoErro>
        </Bloco>

        <Bloco titulo="Campos e formulário em etapas" uso={'<FormularioEtapas etapa total titulo beneficio acoes> · <CampoTexto> <Selecao> <Caixa> <Radio>'}>
          <FormularioEtapas etapa={2} total={4} titulo="Como você quer anunciar?" beneficio="Assim mostramos primeiro os formatos que servem." acoes={<><Botao icone="chevron-left">Voltar</Botao><Botao variante="acao">Continuar</Botao></>}>
            <div className="lnk-pilha" style={{ maxWidth: 460 }}>
              <Radio name={`perfil-${p}`} value="comercio" rotulo="Comércio local" ajuda="Quero alcançar quem mora em Cuiabá e região." />
              <Radio name={`perfil-${p}`} value="agencia" rotulo="Agência" ajuda="Cuido da mídia de um ou mais clientes." />
              <CampoTexto id={`email-${p}`} rotulo="E-mail" type="email" ajuda="Usamos só para responder à sua proposta." />
              <CampoTexto id={`email-erro-${p}`} rotulo="E-mail (com erro)" type="email" defaultValue="maria@" erro="Digite um e-mail completo, como nome@empresa.com.br." />
              <Selecao id={`area-${p}`} rotulo="Área" opcoes={[{ valor: '', rotulo: 'Escolha' }, { valor: 'marketing', rotulo: 'Marketing' }]} />
              <CampoTexto id={`obs-${p}`} rotulo="Observações" multilinha />
              <Caixa name={`news-${p}`} rotulo="Quero receber a proposta por WhatsApp" ajuda="Nunca vem marcada: você escolhe." />
            </div>
          </FormularioEtapas>
        </Bloco>

        <Bloco titulo="Avisos flutuantes, janelas e gavetas" uso={'<AvisosFlutuantes> + useAviso() · <Janela aberta aoFechar titulo rodape> · <Gaveta deBaixo>'}>
          <DemoFeedback />
        </Bloco>

        <Bloco titulo="Paginação" uso={'<Paginacao atual total hrefDe>'}>
          <Paginacao atual={3} total={9} hrefDe={{ 1: '#', 2: '#', 3: '#', 4: '#', 5: '#', 6: '#', 7: '#', 8: '#', 9: '#' }} />
        </Bloco>

        <Bloco titulo="Ícones" uso={'<Icone nome tamanho rotulo>'}>
          <div className="lnk-linha" style={{ gap: 14 }}>
            {(['award', 'calendar-clock', 'calendar-days', 'mail', 'user-round', 'bell-ring', 'columns-3', 'link-2', 'history', 'trending-up', 'megaphone', 'badge-check', 'layout-dashboard'] as const).map((n) => (
              <span key={n} className="lnk-linha" style={{ gap: 6 }}><span className="lnk-circulo"><Icone nome={n} /></span><code style={{ fontSize: '0.75rem' }}>{n}</code></span>
            ))}
          </div>
        </Bloco>
      </div>
    </div>
  );
}

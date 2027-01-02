import type { Source, SourceVerification } from '../types';

/**
 * Cadastro de fontes do CityNews. Cada fonte foi aberta em 01/01/2027: robots.txt lido, feed baixado e data do item mais recente conferida.
 * TODAS nascem enabled=false e termsStatus='pending': a pesquisa registra o que foi lido, não aprova uso. Quem liga é a lista de
 * aprovações (apps/workers/src/fontes-aprovadas.ts) ou o admin em Studio > Fontes.
 *
 * Ficaram de fora, conferidas na mesma data:
 *  - robots.txt veda robôs de IA: Canal Rural, Cenário MT, Mato Grosso Mais, VG Notícias e Prefeitura de Cuiabá (cuiaba.mt.gov.br);
 *  - robots.txt veda todos os robôs: Secom-MT, Polícia Civil, Polícia Militar, Sesp-MT e Sinfra-MT;
 *  - recusam acesso automatizado (403) ou não respondem: Olhar Direto, Leiagora, ALMT, TCE-MT, MPMT, TJMT, TRE-MT, TRT-23, Diário de Cuiabá,
 *    Estadão Mato Grosso, PNB Online, Repórter MT;
 *  - sem feed nem sitemap útil: Gazeta Digital, Câmara de Cuiabá, Imea, UFMT, Unemat e Cuiabá Esporte Clube;
 *  - G1 Mato Grosso: o feed do estado só devolve itens de 2018.
 */
const VER = (robotsNote: string, notes: string, level: SourceVerification['level'] = 'parcial'): SourceVerification => ({
  researchedBy: 'citynews-implantacao', level, robots: 'permitido', robotsNote: `robots.txt lido em 01/01/2027. ${robotsNote}`, termsExcerpt: null,
  termsFetchedAt: null, consultedAt: '2027-01-01',
  imageRightsNote: 'Nenhuma base de direito registrada; a foto da matéria entra com crédito e link para a página de origem.',
  notes,
});

type Dados = Pick<Source, 'id' | 'name' | 'kind' | 'editorias' | 'host' | 'listingUrl' | 'feedUrl' | 'termsUrl' | 'maxRequestsPerHour' | 'verification'> & Partial<Pick<Source, 'pathPrefix' | 'sitemapUrl' | 'notes'>>;
const fonte = (d: Dados): Source => ({
  pathPrefix: null, termsStatus: 'pending', urlVerified: false, robotsRespected: true, paywall: 'none', enabled: false, imageRights: null, ...d,
});

export const SEED_SOURCES: Source[] = [
  fonte({
    id: 'prefeitura-varzea-grande', name: 'Prefeitura de Várzea Grande', kind: 'government', editorias: ['cuiaba', 'servicos', 'politica'],
    host: 'www.varzeagrande.mt.gov.br', listingUrl: 'https://www.varzeagrande.mt.gov.br', feedUrl: 'https://www.varzeagrande.mt.gov.br/feed', termsUrl: null, maxRequestsPerHour: 6,
    verification: VER('Disallow vazio: tudo permitido.', 'Feed oficial com itens do próprio dia. Página de termos de uso não localizada na página inicial.'),
  }),
  fonte({
    id: 'ifmt', name: 'Instituto Federal de Mato Grosso (IFMT)', kind: 'government', editorias: ['servicos', 'interior'],
    host: 'ifmt.edu.br', listingUrl: 'https://ifmt.edu.br/blog/', feedUrl: 'https://ifmt.edu.br/feed/', termsUrl: null, maxRequestsPerHour: 6,
    verification: VER('Disallow vazio: tudo permitido.', 'Feed oficial do instituto; último item de 30/12/2026. Página de termos de uso não localizada na página inicial.'),
  }),
  fonte({
    id: 'aprosoja-mt', name: 'Aprosoja MT', kind: 'association', editorias: ['agro', 'economia'],
    host: 'aprosoja.com.br', listingUrl: 'https://aprosoja.com.br', feedUrl: null, sitemapUrl: 'https://aprosoja.com.br/sitemap.xml', termsUrl: null, maxRequestsPerHour: 6,
    verification: VER('Allow: /; só vedados /buscar, /produtor e páginas de confirmação.', 'Sem feed. Sitemap declarado no robots.txt; formato dos itens a conferir antes de ligar. Página de termos de uso não localizada na página inicial.'),
  }),
  fonte({
    id: 'hnt', name: 'HNT', kind: 'trade_media', editorias: ['cuiaba', 'politica', 'policia', 'justica', 'esportes'],
    host: 'www.hnt.com.br', listingUrl: 'https://www.hnt.com.br', feedUrl: 'https://www.hnt.com.br/feed', termsUrl: null, maxRequestsPerHour: 10,
    verification: VER('Só o robô TNX tem regra própria; nenhum caminho vedado aos demais.', 'Feed com itens do próprio dia, horário de Cuiabá. Página de termos de uso não localizada na página inicial.'),
  }),
  fonte({
    id: 'rdnews', name: 'RDNews', kind: 'trade_media', editorias: ['politica', 'cuiaba', 'policia', 'justica', 'economia', 'meio-ambiente'],
    host: 'www.rdnews.com.br', listingUrl: 'https://www.rdnews.com.br', feedUrl: 'https://www.rdnews.com.br/feed', termsUrl: null, maxRequestsPerHour: 10,
    verification: VER('Só o robô TNX tem regra própria; nenhum caminho vedado aos demais.', 'Feed com itens do próprio dia. Seção /nacional só entra quando a pauta cita Mato Grosso. Página de termos de uso não localizada na página inicial.'),
  }),
  fonte({
    id: 'o-documento', name: 'O Documento', kind: 'trade_media', editorias: ['cuiaba', 'politica', 'interior', 'cultura'],
    host: 'odocumento.com.br', listingUrl: 'https://odocumento.com.br', feedUrl: 'https://odocumento.com.br/rss/', termsUrl: null, maxRequestsPerHour: 10,
    verification: VER('Vedados só /ghost/, /email/, /r/ e rotas internas.', 'Feed com itens do próprio dia. Página de termos de uso não localizada na página inicial.'),
  }),
  fonte({
    id: 'so-noticias', name: 'Só Notícias', kind: 'trade_media', editorias: ['interior', 'policia', 'agro', 'meio-ambiente', 'esportes'],
    host: 'www.sonoticias.com.br', listingUrl: 'https://www.sonoticias.com.br', feedUrl: 'https://www.sonoticias.com.br/feed/', termsUrl: null, maxRequestsPerHour: 10,
    verification: VER('Vedado só /wp-admin/.', 'Feed com itens do próprio dia; cobre Sinop e o norte do estado. Página de termos de uso não localizada na página inicial.'),
  }),
  fonte({
    id: 'circuito-mt', name: 'Circuito Mato Grosso', kind: 'trade_media', editorias: ['cuiaba', 'cultura', 'politica', 'justica'],
    host: 'circuitomt.com.br', listingUrl: 'https://circuitomt.com.br', feedUrl: 'https://circuitomt.com.br/feed/', termsUrl: null, maxRequestsPerHour: 8,
    verification: VER('Vedado só /wp-admin/.', 'Feed mistura noticiário local com receitas e conteúdo geral; só entra pauta que cita Mato Grosso. Página de termos de uso não localizada na página inicial.'),
  }),
  fonte({
    id: 'primeira-pagina', name: 'Primeira Página', kind: 'trade_media', editorias: ['interior', 'policia', 'meio-ambiente', 'cultura', 'esportes'],
    host: 'primeirapagina.com.br', listingUrl: 'https://primeirapagina.com.br', feedUrl: 'https://primeirapagina.com.br/feed/', termsUrl: null, maxRequestsPerHour: 8,
    verification: VER('Vedados só /wp-admin/, /?s e /*?opinion*.', 'Cobre Mato Grosso e Mato Grosso do Sul; só entra pauta que cita Mato Grosso. Página de termos de uso não localizada na página inicial.'),
  }),
  fonte({
    id: 'muvuca-popular', name: 'Muvuca Popular', kind: 'trade_media', editorias: ['politica', 'cuiaba'],
    host: 'www.muvucapopular.com.br', listingUrl: 'https://www.muvucapopular.com.br', feedUrl: 'https://www.muvucapopular.com.br/feed/', termsUrl: 'https://www.muvucapopular.com.br/politica-de-privacidade/', maxRequestsPerHour: 8,
    verification: VER('Vedado só /wp-admin/.', 'Feed com itens do próprio dia, misturando pauta nacional; só entra pauta que cita Mato Grosso.'),
  }),
  fonte({
    id: 'noticias-agricolas', name: 'Notícias Agrícolas', kind: 'trade_media', editorias: ['agro', 'brasil'],
    host: 'www.noticiasagricolas.com.br', listingUrl: 'https://www.noticiasagricolas.com.br/noticias/', feedUrl: 'https://www.noticiasagricolas.com.br/rss', termsUrl: 'https://www.noticiasagricolas.com.br/politica-de-privacidade/', maxRequestsPerHour: 6,
    verification: VER('Nenhum caminho vedado.', 'Feed nacional do agro; só entra pauta que cita Mato Grosso.'),
  }),
  fonte({
    id: 'agencia-brasil', name: 'Agência Brasil (EBC)', kind: 'trade_media', editorias: ['brasil', 'politica', 'economia', 'servicos'],
    host: 'agenciabrasil.ebc.com.br', listingUrl: 'https://agenciabrasil.ebc.com.br/ultimas', feedUrl: 'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml', termsUrl: null, maxRequestsPerHour: 6,
    verification: VER('Notícias permitidas; Crawl-delay de 10 s para todos os robôs.', 'Agência pública nacional; só entra pauta que cita Mato Grosso. Página de termos de uso não localizada na página inicial.'),
  }),
  fonte({
    id: 'midianews', name: 'MidiaNews', kind: 'trade_media', editorias: ['politica', 'cuiaba', 'policia', 'justica'],
    host: 'www.midianews.com.br', listingUrl: 'https://www.midianews.com.br', feedUrl: null, sitemapUrl: 'https://www.midianews.com.br/sitemaps/sitemap-index.xml', termsUrl: 'https://www.midianews.com.br/politica-e-privacidade/normas-de-seguranca-e-privacidade/404945', maxRequestsPerHour: 6,
    verification: VER('Vedado só /imprime.php.', 'Sem feed. Índice de sitemaps declarado no robots.txt; formato a conferir antes de ligar.'),
  }),
  fonte({
    id: 'folhamax', name: 'FolhaMax', kind: 'trade_media', editorias: ['politica', 'policia', 'justica', 'cuiaba'],
    host: 'www.folhamax.com', listingUrl: 'https://www.folhamax.com', feedUrl: null, sitemapUrl: 'https://www.folhamax.com/storage/sitemaps/sitemap-index.xml', termsUrl: null, maxRequestsPerHour: 6,
    verification: VER('Crawl-delay de 10 s; nenhum caminho vedado.', 'Sem feed. Índice de sitemaps declarado no robots.txt; formato a conferir antes de ligar. Página de termos de uso não localizada na página inicial.'),
  }),
  // Casas legislativas: feed nacional conferido em 22/11/2026 e relido em 01/01/2027; só entra pauta que cita Mato Grosso.
  fonte({
    id: 'camara-noticias', name: 'Câmara dos Deputados', kind: 'government', editorias: ['brasil', 'politica'],
    host: 'www.camara.leg.br', pathPrefix: '/noticias', listingUrl: 'https://www.camara.leg.br/noticias/', feedUrl: 'https://www.camara.leg.br/noticias/rss/ultimas-noticias',
    termsUrl: 'https://www2.camara.leg.br/termo-de-uso-e-politica-de-privacidade', maxRequestsPerHour: 6,
    verification: {
      ...VER('/noticias permitido para todos; o arquivo bloqueia robôs de treinamento de IA pelo nome e listas de proposições.', 'O termo permite reproduzir dados e imagens do portal citando a Câmara dos Deputados. Uso só como fonte de fato, nunca para treinamento.', 'lido'),
      termsExcerpt: '"Você pode reproduzir gratuitamente dados, imagens e infografias publicados no portal da Câmara"', termsFetchedAt: '2026-11-22',
    },
  }),
  fonte({
    id: 'senado-noticias', name: 'Agência Senado', kind: 'government', editorias: ['brasil', 'politica'],
    host: 'www12.senado.leg.br', pathPrefix: '/noticias', listingUrl: 'https://www12.senado.leg.br/noticias', feedUrl: 'https://www12.senado.leg.br/noticias/rss.xml',
    termsUrl: 'https://www12.senado.leg.br/noticias/politica-de-uso', maxRequestsPerHour: 6,
    verification: {
      ...VER('Disallow vazio: tudo permitido.', 'A política de uso libera a reprodução de matérias e fotografias sem descaracterizar o conteúdo.', 'lido'),
      termsExcerpt: '"A reprodução de matérias e fotografias é livre, desde que não haja descaracterização de conteúdo"', termsFetchedAt: '2026-11-22',
    },
  }),
];

/** Mesmo cadastro, nome usado por testes e ferramentas que só olham a base. */
export const SEED_BASE_SOURCES = SEED_SOURCES;

// Cadastros de ENSAIO (não entram na coleta do CityNews): formatos reais de sitemap que a regra do coletor precisa atender.
import type { Source } from '../src/types';

export const FONTES_SITEMAP_ENSAIO = [
  {
    "id": "cvm",
    "name": "CVM - Comissão de Valores Mobiliários (Notícias)",
    "kind": "regulator",
    "editorias": [
      "economia",
      "mato-grosso"
    ],
    "host": "www.gov.br",
    "pathPrefix": "/cvm",
    "listingUrl": "https://www.gov.br/cvm/pt-br/assuntos/noticias",
    "feedUrl": null,
    "termsUrl": "https://www.gov.br/pt-br/termos-de-uso",
    "termsStatus": "pending",
    "urlVerified": false,
    "robotsRespected": true,
    "paywall": "none",
    "enabled": false,
    "imageRights": null,
    "maxRequestsPerHour": 70,
    "verification": {
      "researchedBy": "ln-editorial-engineer",
      "level": "lido",
      "robots": "permitido",
      "robotsNote": "https://www.gov.br/cvm/robots.txt lido (resumo): 'User-agent: *' com 'Disallow:' vazio (nada bloqueado); regras específicas só para Googlebot (/*sendto_form$, /*folder_factories$). Caminho de notícias e feed permitidos.",
      "termsExcerpt": null,
      "termsFetchedAt": "2026-11-22",
      "consultedAt": "2026-11-22",
      "imageRightsNote": "Licença CC BY-ND 3.0 aplicada ao conteúdo do site (atribuição, sem obras derivadas); sem regra específica de imagens. Sem menção a raspagem/automação.",
      "notes": "Cadastro de ensaio."
    },
    "sitemapUrl": "https://www.gov.br/cvm/sitemap-index.xml",
    "sitemapPathPrefix": "/cvm/pt-br/assuntos/noticias/",
    "sitemapPathExclude": [
      "^/cvm/pt-br/assuntos/noticias/anexos(/.*)?$",
      "^/cvm/pt-br/assuntos/noticias/[0-9]{4}(-[0-9]+)?/?$"
    ]
  },
  {
    "id": "anac",
    "name": "ANAC - Agência Nacional de Aviação Civil (Notícias)",
    "kind": "regulator",
    "editorias": [
      "cuiaba",
      "politica",
      "esportes"
    ],
    "host": "www.gov.br",
    "pathPrefix": "/anac",
    "listingUrl": "https://www.gov.br/anac/pt-br/assuntos/noticias",
    "feedUrl": null,
    "termsUrl": "https://www.gov.br/pt-br/termos-de-uso",
    "termsStatus": "pending",
    "urlVerified": false,
    "robotsRespected": true,
    "paywall": "none",
    "enabled": false,
    "imageRights": null,
    "maxRequestsPerHour": 70,
    "verification": {
      "researchedBy": "ln-editorial-engineer",
      "level": "parcial",
      "robots": "permitido",
      "robotsNote": "https://www.gov.br/anac/robots.txt lido (resumo): 'User-agent: *' bloqueia apenas /search e /login; sitemap https://www.gov.br/anac/sitemap-index.xml. Caminho de notícias permitido.",
      "termsExcerpt": null,
      "termsFetchedAt": "2026-11-22",
      "consultedAt": "2026-11-22",
      "imageRightsNote": "Rodapé da página de notícias da ANAC declara licença CC BY-ND 3.0 para todo o conteúdo; sem regra específica de imagens.",
      "notes": "Cadastro de ensaio."
    },
    "sitemapUrl": "https://www.gov.br/anac/sitemap-index.xml",
    "sitemapPathPrefix": "/anac/pt-br/noticias/",
    "sitemapPathExclude": [
      "^/anac/pt-br/noticias/[0-9]{4}(-[0-9]+)?/?$"
    ]
  },
  {
    "id": "idv",
    "name": "IDV - Instituto para Desenvolvimento do Varejo",
    "kind": "association",
    "editorias": [
      "cultura"
    ],
    "host": "www.idv.org.br",
    "pathPrefix": null,
    "listingUrl": "https://www.idv.org.br/noticias/",
    "feedUrl": null,
    "termsUrl": "https://www.idv.org.br/politica-de-privacidade",
    "termsStatus": "pending",
    "urlVerified": false,
    "robotsRespected": true,
    "paywall": "none",
    "enabled": false,
    "imageRights": null,
    "maxRequestsPerHour": 10,
    "verification": {
      "researchedBy": "ln-editorial-engineer",
      "level": "lido",
      "robots": "permitido",
      "robotsNote": "robots.txt lido: User-agent * 'Disallow: /wp-admin/' com excecao /wp-admin/admin-ajax.php; sem bloqueio de noticias. Sitemap: https://www.idv.org.br/sitemap_index.xml.",
      "termsExcerpt": null,
      "termsFetchedAt": "2026-11-22T18:48:40-03:00",
      "consultedAt": "2026-11-22T18:48:30-03:00",
      "imageRightsNote": "não informado (apenas direitos reservados no rodape; nenhum termo de uso encontrado)",
      "notes": "Cadastro de ensaio."
    },
    "sitemapUrl": "https://www.idv.org.br/sitemap_index.xml",
    "sitemapPathPrefix": "/noticia/",
    "sitemapPathExclude": [
      "^/noticia/?$"
    ]
  },
  {
    "id": "accor-newsroom",
    "name": "Accor - Newsroom do grupo",
    "kind": "press_room",
    "editorias": [
      "esportes"
    ],
    "host": "group.accor.com",
    "pathPrefix": null,
    "listingUrl": "https://group.accor.com/en/news-media",
    "feedUrl": null,
    "termsUrl": "https://group.accor.com/en/legal-terms",
    "termsStatus": "pending",
    "urlVerified": false,
    "robotsRespected": true,
    "paywall": "none",
    "enabled": false,
    "imageRights": null,
    "maxRequestsPerHour": 8,
    "verification": {
      "researchedBy": "ln-editorial-engineer",
      "level": "lido",
      "robots": "permitido",
      "robotsNote": "robots.txt lido: User-agent * bloqueia */404, */error, ?filter=, ?page=, /accessibility, /search?prod_search_index e /contact-us?profile. /en/news-media nao bloqueado (nao usar paginacao ?page=). Sitemap: https://group.accor.com/api/sitemap.",
      "termsExcerpt": null,
      "termsFetchedAt": "2026-11-22T18:48:45-03:00",
      "consultedAt": "2026-11-22T18:48:30-03:00",
      "imageRightsNote": "Termos: uso limitado a fins pessoais/nao comerciais; copias autorizadas devem trazer '©Copyright Accor SA'; fotografias sob a mesma protecao. Termos tambem dizem: 'The extraction and/or repeated re-use of the content, even non substantial, of this site is also prohibited' - raspagem nao permitida. Material de imprensa nao tratado separadamente: não informado como liberado.",
      "notes": "Cadastro de ensaio."
    },
    "sitemapUrl": "https://group.accor.com/api/sitemap",
    "sitemapPathPrefix": "/en/news-stories/",
    "sitemapPathExclude": [
      "^/en/news-stories/page/[0-9]+/?$"
    ]
  },
  {
    "id": "anpd",
    "name": "ANPD - Autoridade Nacional de Protecao de Dados",
    "kind": "regulator",
    "editorias": [
      "mato-grosso",
      "seguranca",
      "servicos"
    ],
    "host": "www.gov.br",
    "pathPrefix": "/anpd",
    "listingUrl": "https://www.gov.br/anpd/pt-br/assuntos/noticias",
    "feedUrl": null,
    "termsUrl": "https://www.gov.br/pt-br/termos-de-uso",
    "termsStatus": "pending",
    "urlVerified": false,
    "robotsRespected": true,
    "paywall": "none",
    "enabled": false,
    "imageRights": null,
    "maxRequestsPerHour": 70,
    "verification": {
      "researchedBy": "ln-editorial-engineer",
      "level": "parcial",
      "robots": "permitido",
      "robotsNote": "https://www.gov.br/robots.txt (200): grupo User-agent * so tem Disallow para /economia/pt-br/internet/*, sufixos sendto_form/folder_factories e regras restritas a /ebserh e /mre. /anpd/... nao e bloqueado. Sitemap: https://www.gov.br/sitemap.xml.gz.",
      "termsExcerpt": null,
      "termsFetchedAt": "2026-11-22T18:44:20-03:00",
      "consultedAt": "2026-11-22T18:43:50-03:00",
      "imageRightsNote": "não informado: a licenca CC BY-ND 3.0 e declarada para 'todo o conteudo do site', mas a pagina de termos nao detalha imagens nem midia de terceiros. SemDerivacoes: nao adaptar/alterar o conteudo; citar fonte.",
      "notes": "Cadastro de ensaio."
    },
    "sitemapUrl": "https://www.gov.br/anpd/sitemap-index.xml",
    "sitemapPathPrefix": "/anpd/pt-br/assuntos/noticias/"
  }
] as unknown as Source[];

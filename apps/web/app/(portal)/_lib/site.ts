import { assertIndexavelEnv, assertVitrineEnv, resolveSiteUrl } from './indexing';

assertVitrineEnv();
assertIndexavelEnv();

export const SITE_NAME = 'CityNews';
export const SITE_TAGLINE = 'O ponto da cidade. Notícia, agenda e serviço no mesmo lugar.';
/** `<title>` e H1 da home (sem SEO publicado no Studio): o termo que se busca, não o slogan. */
export const SITE_TITULO = `${SITE_NAME}: notícias de Cuiabá e Mato Grosso`;
export const SITE_DESCRIPTION =
  'Notícias de Cuiabá, Várzea Grande e Mato Grosso: política, economia, agro, segurança, serviços, esporte e cultura, com fonte em cada matéria.';
/** Domínio não assumido (Blueprint §2): vem de NEXT_PUBLIC_SITE_URL; em produção o build falha sem ela. */
export const SITE_URL = resolveSiteUrl();
export const INSTITUTIONAL_AUTHOR = 'Redação CityNews';

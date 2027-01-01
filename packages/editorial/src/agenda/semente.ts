// Curadoria da agenda de Cuiabá e Mato Grosso. Só fatos (nome, período, local e links), com a data conferida em 01/01/2027 na página citada em
// `fonteUrl` (de preferência a do organizador). Evento sem data confirmada fica de fora até ter data. Evento cancelado sai daqui: a Parecis
// SuperAgro 2027 (14 a 16 de abril) foi cancelada pelos organizadores em outubro de 2026 e por isso não está na lista.
import type { Periodo } from './datas';

export interface EventoColetado extends Periodo {
  /** Chave estável do item (não duplica entre rodadas). */
  chave: string;
  titulo: string;
  local: string;
  /** Site do evento, quando existe. */
  url: string | null;
  /** Página da fonte (proveniência pública). */
  fonteUrl: string;
  editorias: string[];
}

export const SEMENTE_VERIFICADA_EM = '2027-01-01';

export const CURADORIA: readonly (Omit<EventoColetado, 'chave'> & { slug: string })[] = [
  { slug: 'corrida-de-reis-2027', titulo: '42ª Corrida de Reis', inicio: '2027-01-10', fim: '2027-01-10', local: 'Cuiabá, MT', url: 'https://www.corridadereis.com.br/', fonteUrl: 'https://www.corridadereis.com.br/', editorias: ['esportes', 'cuiaba'] },
  { slug: 'vinde-e-vede-cuiaba-2027', titulo: 'Vinde e Vede 2027', inicio: '2027-02-06', fim: '2027-02-09', local: 'Arena Pantanal, Cuiabá, MT', url: null, fonteUrl: 'https://arquidiocesecuiaba.org.br/apos-reuniao-e-apoio-do-poder-publico-vinde-e-vede-2027-sera-realizado-na-arena-pantanal', editorias: ['cultura', 'cuiaba'] },
  { slug: 'show-safra-mato-grosso-2027', titulo: 'Show Safra Mato Grosso 2027', inicio: '2027-03-22', fim: '2027-03-25', local: 'Fundação Rio Verde, Lucas do Rio Verde, MT', url: 'https://www.showsafra.com.br/', fonteUrl: 'https://www.showsafra.com.br/', editorias: ['agro', 'mato-grosso'] },
  { slug: 'farm-show-mt-2027', titulo: 'Farm Show MT 2027', inicio: '2027-03-30', fim: '2027-04-02', local: 'Primavera do Leste, MT', url: 'https://farmshow.com.br/', fonteUrl: 'https://farmshow.com.br/farm-show-mato-grosso-2027-anuncia-nova-data-feira-sera-realizada-de-30-de-marco-a-2-de-abril/', editorias: ['agro', 'mato-grosso'] },
  { slug: 'brazil-superfoods-summit-2027', titulo: 'Brazil Superfoods Summit 2027', inicio: '2027-04-07', fim: '2027-04-08', local: 'Cenarium Rural, Cuiabá, MT', url: 'https://superfoodssummit.com.br/', fonteUrl: 'https://superfoodssummit.com.br/', editorias: ['agro', 'cuiaba'] },
  { slug: 'norte-show-2027', titulo: 'Norte Show 2027', inicio: '2027-04-20', fim: '2027-04-23', local: 'Parque de Exposições Acrinorte, Sinop, MT', url: 'https://norteshow.com.br/', fonteUrl: 'https://www.cdlsinop.com.br/comunicacao/noticias/cdl-sinop-participa-do-lancamento-da-norte-show-2027/11298', editorias: ['agro', 'mato-grosso'] },
  { slug: 'feipecc-2027', titulo: 'Feipecc 2027: pesca, camping e tiro esportivo', inicio: '2027-04-22', fim: '2027-04-24', local: 'Centro de Eventos do Pantanal, Cuiabá, MT', url: 'https://feipecc.com.br/', fonteUrl: 'https://feipecc.com.br/', editorias: ['esportes', 'cuiaba'] },
  { slug: 'congresso-espirita-mt-2027', titulo: '8º Congresso Espírita de Mato Grosso', inicio: '2027-05-21', fim: '2027-05-23', local: 'Cuiabá, MT', url: 'https://sympla.com.br/evento/8o-congresso-espirita-de-mato-grosso-1o-congresso-espirita-da-juventude-de-mato-grosso/3638412', fonteUrl: 'https://sympla.com.br/evento/8o-congresso-espirita-de-mato-grosso-1o-congresso-espirita-da-juventude-de-mato-grosso/3638412', editorias: ['cultura', 'cuiaba'] },
  { slug: 'fit-pantanal-2027', titulo: 'FIT Pantanal 2027', inicio: '2027-06-03', fim: '2027-06-06', local: 'Centro de Eventos do Pantanal, Cuiabá, MT', url: null, fonteUrl: 'https://fecomerciomt.org.br/fit-pantanal-2027-apresenta-novidades-a-imprensa-da-capital-durante-lancamento-em-cuiaba', editorias: ['economia', 'cuiaba'] },
  { slug: 'elas-no-campo-2027', titulo: 'Encontro Elas no Campo 2027', inicio: '2027-06-17', fim: '2027-06-18', local: 'Cuiabá, MT', url: 'https://sympla.com.br/evento/encontro-elas-no-campo-2027/3467900', fonteUrl: 'https://sympla.com.br/evento/encontro-elas-no-campo-2027/3467900', editorias: ['agro', 'cuiaba'] },
];

export const sementeCuradoria = (): EventoColetado[] =>
  CURADORIA.map(({ slug, ...e }) => ({ ...e, editorias: [...e.editorias], chave: `curadoria:${slug}` }));

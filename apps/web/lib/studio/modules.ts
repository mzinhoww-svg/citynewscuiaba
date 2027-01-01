// Registro dos módulos do painel do CityNews (Blueprint v2.0 §5 e §9, rotas /admin/*). Fonte única da navegação, do controle de acesso e dos estados vazios.
import type { FlagName } from '@ln/contracts';
import type { Role, Session } from '@ln/auth';

export type GrupoId = 'redacao' | 'site' | 'distribuicao' | 'comercial' | 'sistema';

export const GRUPOS: Record<GrupoId, string> = {
  redacao: 'Redação',
  site: 'Site',
  distribuicao: 'Redes sociais',
  comercial: 'Comercial',
  sistema: 'Sistema e custos',
};

export interface StudioModule {
  slug: string;
  nome: string;
  grupo: GrupoId;
  descricao: string;
  /** Funções essenciais (Blueprint §5): listadas no estado vazio como escopo previsto. */
  funcoes: readonly string[];
  /** Papéis com acesso. Negar por padrão: papel fora da lista não entra. */
  roles: readonly Role[];
  /** Flag do contrato que libera o backend do módulo, quando existir. Desligada por padrão. */
  flag?: FlagName;
  /** true: tela com funcionamento próprio (hoje só o Matérias). false: tela funcional com estado vazio. */
  implementado: boolean;
  /** Rota(s) /admin do Blueprint §9 que este módulo cobre. */
  rotasBlueprint?: readonly string[];
  /** Flag que, desligada, TIRA o módulo do Studio (some da navegação e a tela responde 404). Código e dados ficam. */
  ocultoSem?: FlagName;
  /**
   * Fora do Studio (fechamento de 11/12/2026, pedido do proprietário): tela sem uso ou só com estado vazio. Some da navegação e a rota
   * responde 404; código e dados ficam, e voltar é tirar esta marca.
   */
  retirado?: true;
}

/** O CityNews tem um só papel com acesso ao painel: admin. */
const ADMIN: readonly Role[] = ['admin'];

export const MODULES: readonly StudioModule[] = [
  { slug: 'cms', nome: 'Matérias', grupo: 'redacao', descricao: 'Fila editorial, editor com fontes, imagem e base de direito, versões, revisão e fila de checagem.', funcoes: ['Fila por estado, editoria e busca', 'Editor com fontes e claims', 'Imagem e base de direito', 'Versões (edição gera nova versão)', 'Fila de checagem e aprovação ligada à versão'], roles: ADMIN, implementado: true },
  { slug: 'publicacoes', nome: 'Publicações', grupo: 'redacao', descricao: 'Matérias que foram ao ar (Fábrica e manuais), despublicação com motivo e histórico de recibos, correções e despublicações.', funcoes: ['Publicações por estado e origem', 'Despublicação com motivo (chefia)', 'Histórico de recibos, correções e despublicações'], roles: ADMIN, flag: 'publicacaoAutonoma', implementado: true },
  { slug: 'fontes', nome: 'Fontes', grupo: 'redacao', descricao: 'Cadastro de fontes públicas, conectores, permissão e cooldown.', funcoes: ['CRUD de fontes', 'Conectores e teste de fetch permitido', 'Status, permissão e licença', 'Cooldown e logs'], roles: ADMIN, implementado: true },
  { slug: 'agenda', nome: 'Agenda', grupo: 'redacao', descricao: 'Calendário editorial e eventos moderados com fonte oficial.', funcoes: ['CRUD de eventos e moderação', 'Datas, links e cobertura', 'Calendário editorial multicanal'], roles: ADMIN, implementado: true },
  { slug: 'midia', nome: 'Imagens', grupo: 'redacao', descricao: 'Upload com metadados, evidência de licença, expiração e texto alternativo.', funcoes: ['Upload e metadados', 'Evidência de licença e expiração', 'Texto alternativo', 'Deduplicação'], roles: ADMIN, implementado: true },
  { slug: 'home-menus', nome: 'Home e menus', grupo: 'site', descricao: 'Ordem dos blocos da home, menus, rodapé e espaços publicitários.', funcoes: ['Ordenação e pin', 'Agendamento', 'Preview e rollback', 'Posições com dimensão reservada'], roles: ADMIN, implementado: true },
  { slug: 'seo', nome: 'SEO', grupo: 'site', descricao: 'Canônica, redirecionamentos, indexação, sitemap e RSS.', funcoes: ['Redirects', 'Indexação e sitemap', 'Dados estruturados', 'Links internos'], roles: ADMIN, implementado: true },
  { slug: 'analytics', nome: 'Audiência', grupo: 'site', descricao: 'Audiência do portal pela medição própria, sem cookie: visualizações por dia, páginas mais lidas, origem e dispositivo.', funcoes: ['Visualizações por dia', 'Páginas mais lidas', 'Origem e dispositivo'], roles: ADMIN, flag: 'analytics', implementado: true, ocultoSem: 'analytics' },
  { slug: 'social', nome: 'Redes sociais', grupo: 'distribuicao', descricao: 'Pacotes por canal, aprovação e status. Os posts automáticos ficam desligados até o CityNews ter página própria.', funcoes: ['Cópias por canal e preview', 'Aprovação', 'Fallback export/manual', 'Status e deduplicação'], roles: ADMIN, flag: 'linkedin', implementado: true },
  { slug: 'creative', nome: 'Cards sociais', grupo: 'distribuicao', descricao: 'Cards sociais por template (matéria e análise autoral), prévia, revisão e download do PNG. Nada publica.', funcoes: ['Templates de peça', 'Composição determinística', 'Aprovação de criativo'], roles: ADMIN, flag: 'instagram', implementado: true },
  { slug: 'crm', nome: 'Clientes e propostas', grupo: 'comercial', descricao: 'Leads, pipeline, propostas e histórico.', funcoes: ['Leads e pipeline', 'Proposta versionada', 'Tarefas e histórico'], roles: ADMIN, implementado: true },
  { slug: 'inventario', nome: 'Espaços de anúncio', grupo: 'comercial', descricao: 'Slots, capacidade e reserva. Nenhum formato sem capacidade fica à venda.', funcoes: ['Calendário por slot', 'Capacidade e reserva', 'Exclusividade e preview'], roles: ADMIN, flag: 'adServerVendas', implementado: true },
  { slug: 'campanhas', nome: 'Anúncios', grupo: 'comercial', descricao: 'Flights, criativos, UTM, entrega e relatório.', funcoes: ['Flight e anunciante', 'Criativos e pesos', 'UTM e relatório'], roles: ADMIN, flag: 'adServerVendas', implementado: true },
  { slug: 'modelops', nome: 'Modelos', grupo: 'sistema', descricao: 'Catálogo de modelos, roteamento e evals.', funcoes: ['Catálogo e health', 'Regras de roteamento (dry run)', 'Evals e promoção humana'], roles: ADMIN, flag: 'modelosHabilitados', implementado: true, rotasBlueprint: ['/admin/modelops', '/admin/modelops/routing', '/admin/modelops/evals', '/admin/workflows'] },
  { slug: 'finops', nome: 'Custos', grupo: 'sistema', descricao: 'Orçamento, consumo, forecast e kill switch.', funcoes: ['Reservado × real', 'Forecast e alertas', 'Kill switch'], roles: ADMIN, flag: 'modelosHabilitados', implementado: true, rotasBlueprint: ['/admin/finops'] },
  { slug: 'auditoria', nome: 'Auditoria', grupo: 'sistema', descricao: 'Trilha de ações, trust e integrações.', funcoes: ['Trilha de ações por identidade', 'Fact check, licenças e LGPD', 'Integrações e credenciais mascaradas'], roles: ADMIN, implementado: true, rotasBlueprint: ['/admin/trust', '/admin/integrations'] },
  { slug: 'catalogo', nome: 'Componentes', grupo: 'sistema', descricao: 'Componentes do painel e do portal em todos os estados, nos temas claro e escuro, com o código de uso.', funcoes: ['Componentes e estados', 'Temas claro e escuro', 'Código de uso'], roles: ADMIN, implementado: true },
];

export function findModule(slug: string): StudioModule | undefined {
  return MODULES.find((m) => m.slug === slug);
}

export type AccessResult = { ok: true } | { ok: false; reason: 'NO_SESSION' | 'NO_MFA' | 'FORBIDDEN' };

/** Negar por padrão: sem sessão, sem MFA ou sem papel listado, o acesso é recusado. */
export function checkAccess(session: Session | null, allowed: readonly Role[]): AccessResult {
  if (!session) return { ok: false, reason: 'NO_SESSION' };
  if (!session.mfa) return { ok: false, reason: 'NO_MFA' };
  if (!session.roles.some((r) => allowed.includes(r))) return { ok: false, reason: 'FORBIDDEN' };
  return { ok: true };
}

export function canAccessModule(session: Session | null, mod: StudioModule): boolean {
  return checkAccess(session, mod.roles).ok;
}

/** Módulos visíveis para a sessão. `flagLigada` decide os módulos com `ocultoSem` (sem ela, eles ficam de fora). */
export function visibleModules(session: Session | null, flagLigada: (nome: FlagName) => boolean = () => false): StudioModule[] {
  return MODULES.filter((m) => canAccessModule(session, m) && moduloExposto(m, flagLigada));
}

/** false quando o módulo está retirado, ou tem `ocultoSem` e essa flag está desligada. */
export function moduloExposto(mod: StudioModule, flagLigada: (nome: FlagName) => boolean): boolean {
  if (mod.retirado) return false;
  return !mod.ocultoSem || flagLigada(mod.ocultoSem);
}

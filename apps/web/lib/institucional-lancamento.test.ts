import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ASSINATURA, EDITORIAS, ILLUSTRATION_LABEL } from '@ln/contracts';
import { CANAL, CONTATO_WHATSAPP, EMPRESA } from '../app/(portal)/_lib/contato';
import { INFO_DOCS } from '../app/(portal)/_lib/institutional';

// O que o texto institucional afirma tem de ser o que o produto faz, e o que ainda não está definido (empresa, CNPJ, encarregado, e-mail,
// redes) não pode ser inventado.
const texto = (slug: string) => JSON.stringify(INFO_DOCS[slug]);
const tudo = JSON.stringify(INFO_DOCS);
const ler = (caminho: string) => readFileSync(fileURLToPath(new URL(caminho, import.meta.url)), 'utf8');
const titulos = (slug: string) => INFO_DOCS[slug]!.sections.map((s) => s.heading);

describe('institucional do CityNews', () => {
  it('as páginas existem com as seções esperadas', () => {
    expect(Object.keys(INFO_DOCS)).toEqual(['sobre', 'politica-editorial', 'correcoes', 'privacidade', 'termos', 'publicidade', 'contato']);
    expect(titulos('sobre')).toEqual(['O que cobrimos', 'Assinatura', 'De onde vem a informação', 'Independência', 'Fale com a gente']);
    expect(titulos('politica-editorial')).toEqual(expect.arrayContaining(['Princípios', 'O que é notícia aqui', 'Polícia, Justiça e vítimas', 'Eleições e política', 'Fontes e atribuição', 'Autoria', 'Conteúdo patrocinado', 'Erros e correções']));
    expect(titulos('correcoes')).toEqual(expect.arrayContaining(['Correções', 'Direito de resposta e pedidos de remoção', 'Créditos e direitos autorais']));
    expect(titulos('privacidade').map((t) => Number(t.split('.')[0]))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(INFO_DOCS['privacidade']!.sections.filter((s) => s.id === 'cookies')).toHaveLength(1);
  });

  it('as editorias citadas são as do portal; assinatura e rótulo de ilustração batem com o produto', () => {
    for (const e of EDITORIAS) expect(texto('sobre'), e.slug).toContain(e.nome);
    expect(ASSINATURA).toBe('Redação CityNews');
    expect(texto('politica-editorial')).toContain(ASSINATURA);
    expect(texto('politica-editorial')).toContain(ILLUSTRATION_LABEL);
  });

  it('não inventa empresa, CNPJ, e-mail, rede social, prazo nem revisão humana de toda matéria; minutas mantêm o aviso', () => {
    expect(EMPRESA).toBeNull();
    expect(tudo).not.toMatch(/\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}|LTDA/i);
    expect(tudo).not.toMatch(/@[a-z0-9-]+\.[a-z]{2,}|linkedin\.com|instagram\.com/i);
    expect(tudo).not.toMatch(/(toda|cada) matéria (é|foi) (lida|revisada|aprovada) por (uma )?pessoa/i);
    expect(tudo).not.toMatch(/em até \d+ (dias|horas)|prazo de \d+/i);
    expect(tudo).not.toMatch(/fidelidade|milhas|loyalty/i);
    for (const s of ['privacidade', 'termos', 'publicidade']) expect(INFO_DOCS[s]?.draftNotice, s).toMatch(/validação jurídica/);
  });

  it('o canal citado é o WhatsApp do CityNews em toda página que promete atendimento', () => {
    expect(CANAL).toContain(CONTATO_WHATSAPP.numero);
    for (const slug of ['sobre', 'correcoes', 'privacidade', 'contato']) expect(texto(slug), slug).toContain(CANAL);
  });

  it('o leitor não tem conta: a privacidade diz isso e o portal não tem a página', () => {
    expect(texto('privacidade')).toContain('O leitor não precisa de conta nem de cadastro.');
    expect(() => ler('../app/(portal)/conta/page.tsx')).toThrow();
    expect(() => ler('../app/(portal)/newsletter/page.tsx')).toThrow();
  });

  it('o código sustenta o que a privacidade diz sobre limpeza, sessão, auditoria e limite por IP', () => {
    const p = texto('privacidade');
    expect(p).toContain('depois de 12 meses sem alteração no pedido ou na oportunidade ligada a ele, ou, se foi descartado, 30 dias depois do descarte');
    expect(ler('../../workers/src/lead-retention.ts')).toMatch(/NAO_CONVERTIDO_MESES = 12;[^]*DESCARTADO_DIAS = 30;/);
    expect(p).toContain('vale por até 30 dias, contados da entrada ou da última renovação feita durante o uso');
    expect(ler('../../../packages/auth/src/server.ts')).toMatch(/SESSAO_SEGUNDOS = 30 \* 86_400;[^]*expiresIn: opts\.sessionSeconds \?\? SESSAO_SEGUNDOS,\s+updateAge: SESSAO_RENOVA_SEGUNDOS,/);
    expect(p).toContain('iniciadas há mais de 24 horas');
    expect(ler('../../../packages/auth/src/attempts.ts')).toMatch(/ATTEMPT_RETENTION_MS = 24 \* 3_600_000;/);
    expect(p).toContain('esse código é apagado depois de 12 meses');
    expect(ler('../../workers/src/audit-ip-retention.ts')).toMatch(/AUDIT_IP_MESES = 12;[^]*UPDATE audit_log SET ip = NULL/);
    const main = ler('../../workers/src/main.ts');
    for (const f of ['startAttemptRetention({', 'startLeadRetention({', 'startAuditIpRetention({']) expect(main, f).toContain(f);
    const login = ler('../../../packages/auth/src/handler.ts');
    expect(login).toContain("acquireAttempt(db, 'conta', email, t)"); expect(login).toContain("acquireAttempt(db, 'ip', ip, t)");
    expect(login).toMatch(/const emailRef = auditEmail\(email\)/);
    expect(login).not.toMatch(/detalhe: \{ email\b/);
    expect(ler('../app/api/_lib/commercial/index.ts')).toMatch(/limitedForm: \(r\) => r\.path === LEADS_PATH/);
    expect(ler('../app/api/_lib/editorial/index.ts')).toMatch(/limitedForm: \(r\) => r\.path === `\$\{PUB\}\/right-of-reply`/);
    expect(ler('../app/api/_lib/agenda.ts')).toContain('`agenda:${c.ip}`');
  });

  it('a correção aparece na própria matéria, com o título que a página promete', () => {
    expect(texto('correcoes')).toContain('“Histórico de correções”');
    expect(ler('../app/(portal)/noticia/[slug]/page.tsx')).toContain('Histórico de correções');
  });
});

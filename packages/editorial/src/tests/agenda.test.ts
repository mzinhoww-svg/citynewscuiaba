import { describe, expect, it } from 'vitest';
import {
  CURADORIA, parsePeriodoPt, rodadaAgenda, sementeCuradoria, AGENDA_SERVICE_ACTOR, type AgendaStore, type CamposAgenda, type EventoColetado, type EventoGravado,
} from '../index';

describe('datas em português', () => {
  it.each([
    ['8 de dezembro de 2026', '2026-12-08', '2026-12-08'],
    ['7 a 10 de janeiro de 2027', '2027-01-07', '2027-01-10'],
    ['28 de abril a 1 de maio de 2027', '2027-04-28', '2027-05-01'],
    ['16 de Março a 18 de Março de 2027', '2027-03-16', '2027-03-18'],
    ['30 de dezembro a 2 de janeiro de 2027', '2026-12-30', '2027-01-02'],
    ['28 de dezembro de 2026 a 2 de janeiro de 2027', '2026-12-28', '2027-01-02'],
  ])('%s', (txt, inicio, fim) => expect(parsePeriodoPt(txt)).toEqual({ inicio, fim }));

  it('data que não existe ou texto sem data não vira palpite', () => {
    expect(parsePeriodoPt('31 de fevereiro de 2027')).toBeNull();
    expect(parsePeriodoPt('10 a 7 de janeiro de 2027')).toBeNull();
    expect(parsePeriodoPt('em breve')).toBeNull();
    expect(parsePeriodoPt('3 de brumário de 2027')).toBeNull();
  });
});

describe('semente', () => {
  it('toda entrada tem período válido, fonte https, cidade e editoria do portal; sem chave repetida', () => {
    const todas = sementeCuradoria();
    expect(todas.length).toBeGreaterThanOrEqual(8);
    expect(new Set(todas.map((e) => e.chave)).size).toBe(todas.length);
    const editorias = new Set(['economia', 'politica', 'cuiaba', 'agro', 'cultura', 'esportes', 'servicos', 'policia', 'justica', 'meio-ambiente', 'brasil', 'interior']);
    for (const e of todas) {
      expect(e.fim >= e.inicio, e.chave).toBe(true);
      expect(e.fonteUrl.startsWith('https://'), e.chave).toBe(true);
      expect(e.local, e.chave).toMatch(/MT$/);
      expect(e.editorias.length).toBeGreaterThan(0);
      for (const ed of e.editorias) expect(editorias.has(ed), `${e.chave}:${ed}`).toBe(true);
    }
  });

  it('curadoria cobre agro, esporte e Cuiabá', () => {
    const eds = new Set(CURADORIA.flatMap((c) => c.editorias));
    for (const ed of ['agro', 'esportes', 'cuiaba']) expect(eds.has(ed), ed).toBe(true);
  });
});

class MemStore implements AgendaStore {
  rows: Array<EventoGravado & { titulo: string }> = [];
  async porChaves(chaves: string[]) { return this.rows.filter((r) => chaves.includes(r.chave)); }
  async inserir(e: EventoColetado) { this.rows.push({ id: e.chave, chave: e.chave, titulo: e.titulo, moderacao: 'aprovado', moderadoPor: AGENDA_SERVICE_ACTOR, inicio: e.inicio, fim: e.fim, local: e.local, url: e.url }); }
  async atualizar(id: string, c: CamposAgenda) { Object.assign(this.rows.find((r) => r.id === id)!, c); }
}
const evento = (slug: string, inicio: string, fim: string, over: Partial<EventoColetado> = {}): EventoColetado => ({
  chave: `curadoria:${slug}`, titulo: slug, inicio, fim, local: 'Cuiabá, MT', url: null, fonteUrl: 'https://fonte.example/', editorias: ['cuiaba'], ...over,
});

describe('rodada da agenda', () => {
  it('grava o que falta, pula evento que já acabou e não duplica na segunda rodada', async () => {
    const store = new MemStore();
    const eventos = [evento('feira', '2027-03-01', '2027-03-03'), evento('passado', '2026-11-01', '2026-11-02')];
    expect(await rodadaAgenda({ store, hoje: '2027-01-01', eventos })).toEqual({ semeados: 1, atualizados: 0 });
    expect(store.rows.map((r) => r.chave)).toEqual(['curadoria:feira']);
    expect(await rodadaAgenda({ store, hoje: '2027-01-01', eventos })).toEqual({ semeados: 0, atualizados: 0 });
  });

  it('corrige data e link que mudaram na curadoria', async () => {
    const store = new MemStore();
    await rodadaAgenda({ store, hoje: '2027-01-01', eventos: [evento('feira', '2027-03-01', '2027-03-03')] });
    const r = await rodadaAgenda({ store, hoje: '2027-01-01', eventos: [evento('feira', '2027-03-08', '2027-03-10', { url: 'https://feira.example/' })] });
    expect(r).toEqual({ semeados: 0, atualizados: 1 });
    expect(store.rows[0]).toMatchObject({ inicio: '2027-03-08', fim: '2027-03-10', url: 'https://feira.example/' });
  });

  it('não mexe em evento que o administrador editou nem no que ele rejeitou', async () => {
    const store = new MemStore();
    await rodadaAgenda({ store, hoje: '2027-01-01', eventos: [evento('a', '2027-03-01', '2027-03-03'), evento('b', '2027-03-01', '2027-03-03')] });
    store.rows[0]!.moderadoPor = 'admin';
    store.rows[1]!.moderacao = 'rejeitado';
    const r = await rodadaAgenda({ store, hoje: '2027-01-01', eventos: [evento('a', '2027-04-01', '2027-04-03'), evento('b', '2027-04-01', '2027-04-03')] });
    expect(r).toEqual({ semeados: 0, atualizados: 0 });
    expect(store.rows.every((x) => x.inicio === '2027-03-01')).toBe(true);
  });
});

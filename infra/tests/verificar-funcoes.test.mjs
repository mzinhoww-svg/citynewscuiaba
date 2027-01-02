// Verificação por função da produção: acusa o que quebrou de verdade em 21/12/2026 e se cala quando está tudo certo. Dados MOCK.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verificar } from '../scripts/verificar-funcoes.mjs';

const AGORA = new Date('2026-12-21T23:00:00Z');
const bom = {
  '/api/health': { status: 'ok', version: 'a'.repeat(40) },
  '/api/status/fabrica': { estado: 'ok', motivos: [] },
  '/api/status/coleta': { estado: 'ok' },
  '/api/status/workers': { estado: 'ok' },
  '/api/publico/materias': { data: [{ publicadoEm: '2026-12-21T20:00:00Z' }] },
};
const site = (troca = {}) => async (u) => {
  const p = new URL(u).pathname;
  const t = p in troca ? troca[p] : bom[p] ?? '<html>';
  if (t instanceof Error) throw t;
  if (t instanceof Response) return t.clone();
  return new Response(typeof t === 'string' ? t : JSON.stringify(t));
};
const rodar = (troca, o = {}) => verificar({ url: 'https://portal.example', fetchImpl: site(troca), agora: () => AGORA, dormir: async () => {}, ...o });

test('tudo certo: nenhuma falha', async () => { assert.deepEqual((await rodar()).falhas, []); });

test('os defeitos de 21/12/2026 são acusados, cada um pela sua função', async () => {
  const r = await rodar({
    '/api/status/fabrica': Response.json({ estado: 'atrasada', motivos: ['atrasada'] }, { status: 424 }),
    '/api/status/coleta': new Response('<html>502</html>', { status: 503 }),
    '/agenda': new Response('', { status: 500 }),
    '/api/publico/materias': { data: [{ publicadoEm: '2026-12-19T00:00:00Z' }] },
  });
  assert.equal(r.ok, false);
  assert.deepEqual(r.falhas.map((f) => f.funcao), ['páginas abrem', 'fábrica de notícias', 'coleta das fontes', 'matéria nova']);
  assert.match(r.falhas[1].problema, /estado=atrasada/);
});

test('tropeço que passa na segunda leitura não vira alerta; site fora vira', async () => {
  let n = 0;
  const f = site();
  const instavel = async (u) => { if (u.endsWith('/api/health') && n++ === 0) throw new Error('rede'); return f(u); };
  assert.equal((await verificar({ url: 'https://portal.example', fetchImpl: instavel, agora: () => AGORA, dormir: async () => {} })).ok, true);
  assert.equal((await rodar({ '/api/health': new Error('rede') })).falhas[0].funcao, 'site no ar');
});

test('depois do deploy: versão no ar diferente da esperada é falha', async () => {
  assert.equal((await rodar({}, { commit: 'a'.repeat(40) })).ok, true);
  assert.match((await rodar({}, { commit: 'b'.repeat(40) })).falhas[0].problema, /esperada bbbbbbbb/);
});

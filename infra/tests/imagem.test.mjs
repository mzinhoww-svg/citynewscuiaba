import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ambienteDaImagem, semOpcoesDeTls } from '../scripts/start-imagem.mjs';
import { releaseDaImagem } from '../scripts/preparar-imagem.mjs';

const REL = { appEnv: 'production', commit: 'a'.repeat(40), siteUrl: 'https://x.example', indexavel: false };
const sha = (s) => createHash('sha256').update(s).digest('hex');

test('URL perde só as opções de TLS', () => {
  assert.equal(semOpcoesDeTls('postgres://u:p@h:1/db?sslmode=verify-full&sslrootcert=/a&application_name=cn'), 'postgres://u:p@h:1/db?application_name=cn');
});
test('certificados viram PEM, a URL da fila vira rediss e o commit vem da imagem', () => {
  const { env } = ambienteDaImagem({ LN_APP: 'web', DB_SSL_CA_FILE: '/c/ca', REDIS_URL: 'redis://h:1/1', APP_COMMIT: 'outro', PORTAL_INDEXAVEL: '1' }, REL, (p) => `pem:${p}`);
  assert.equal(env.DB_SSL_CA_PEM, 'pem:/c/ca');
  assert.ok(!('DB_SSL_CA_FILE' in env));
  assert.equal(env.REDIS_URL, 'rediss://h:1/1');
  assert.equal(env.APP_COMMIT, REL.commit);
  assert.ok(!('PORTAL_INDEXAVEL' in env));
});
test('arquivo ilegível: erro diz o nome da variável e nunca o conteúdo', () => {
  assert.throws(() => ambienteDaImagem({ LN_APP: 'web', DB_SSL_KEY_FILE: '/nao' }, REL, () => { throw Object.assign(new Error('segredo'), { code: 'ENOENT' }); }), /^Error: DB_SSL_KEY_FILE não pôde ser lido \(ENOENT\)$/);
});
test('a mesma semente dá o token aos robôs e só a impressão digital ao site', () => {
  const s = 's'.repeat(32);
  const w = ambienteDaImagem({ LN_APP: 'workers', LN_FABRICA_SEMENTE: s }, REL).env;
  const site = ambienteDaImagem({ LN_APP: 'web', LN_FABRICA_SEMENTE: s }, REL).env;
  assert.equal(site.LN_FABRICA_SERVICE_TOKEN_SHA256, sha(w.LN_FABRICA_SERVICE_TOKEN));
  for (const e of [w, site]) assert.ok(!('LN_FABRICA_SEMENTE' in e));
  assert.ok(!('LN_FABRICA_SERVICE_TOKEN' in site));
  assert.throws(() => ambienteDaImagem({ LN_APP: 'web', LN_FABRICA_SEMENTE: 'curta' }, REL), /32 caracteres/);
  assert.throws(() => ambienteDaImagem({}, REL), /LN_APP/);
});
test('commit: o do GitHub, senão LN_COMMIT, senão o hash do conteúdo', () => {
  const root = mkdtempSync(join(tmpdir(), 'cn-img-'));
  try {
    mkdirSync(join(root, 'infra/imagem'), { recursive: true });
    const site = (siteUrl) => writeFileSync(join(root, 'infra/imagem/site.json'), JSON.stringify({ siteUrl, indexavel: false }));
    const commit = (c) => writeFileSync(join(root, 'infra/imagem/commit.txt'), c);
    site('https://x.example'); commit('b'.repeat(40));
    assert.equal(releaseDaImagem({ root, env: {} }).commit, 'b'.repeat(40));
    commit('$Format:%H$');
    assert.equal(releaseDaImagem({ root, env: { LN_COMMIT: 'c'.repeat(40) } }).commit, 'c'.repeat(40));
    assert.match(releaseDaImagem({ root, env: {} }).commit, /^[0-9a-f]{40}$/);
    site('https://x.example/');
    assert.throws(() => releaseDaImagem({ root, env: {} }), /sem barra/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

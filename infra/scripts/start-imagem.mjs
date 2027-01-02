#!/usr/bin/env node
// Entrada da imagem Docker do CityNews. A MESMA imagem roda o site e os robôs; LN_APP escolhe (web | workers).
// A Vertra entrega os certificados do banco e da fila como ARQUIVOS (/app/.vertra/certs/...); o app lê PEM em variável. Aqui acontece só essa
// tradução, mais o que já se sabe da própria imagem (commit, URL, ambiente). Nenhum valor secreto é impresso.
import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const sha256 = (s) => createHash('sha256').update(s).digest('hex');

/** As opções de TLS da URL apontam para arquivos e mudariam a conferência do certificado; o app usa os PEM. */
export function semOpcoesDeTls(raw) {
  const u = new URL(raw);
  for (const k of [...u.searchParams.keys()]) if (/^ssl/i.test(k)) u.searchParams.delete(k);
  return u.toString();
}

/** Ambiente do processo a partir do que a hospedagem entrega. Função pura (o leitor de arquivo é injetado). */
export function ambienteDaImagem(env, release, ler = (p) => readFileSync(p, 'utf8')) {
  const out = { ...env };
  const app = String(env.LN_APP ?? '').trim();
  if (app !== 'web' && app !== 'workers') throw new Error('LN_APP precisa ser web ou workers');
  out.NODE_ENV = 'production';
  out.APP_ENV = release.appEnv;
  out.APP_COMMIT = release.commit;
  out.NEXT_PUBLIC_SITE_URL = release.siteUrl;
  if (release.indexavel) out.PORTAL_INDEXAVEL = '1'; else delete out.PORTAL_INDEXAVEL;
  for (const p of ['DB_SSL', 'REDIS_SSL']) {
    for (const parte of ['CA', 'CERT', 'KEY']) {
      const arquivo = out[`${p}_${parte}_FILE`];
      if (arquivo && !out[`${p}_${parte}_PEM`]) {
        try { out[`${p}_${parte}_PEM`] = ler(arquivo); } catch (e) { throw new Error(`${p}_${parte}_FILE não pôde ser lido (${e?.code ?? 'erro'})`, { cause: e }); }
      }
      delete out[`${p}_${parte}_FILE`];
    }
  }
  if (out.DATABASE_URL) out.DATABASE_URL = semOpcoesDeTls(out.DATABASE_URL);
  if (out.REDIS_URL) out.REDIS_URL = semOpcoesDeTls(out.REDIS_URL).replace(/^redis:/, 'rediss:');
  // Um só segredo sorteado pela hospedagem vira o token dos robôs e, no site, apenas a impressão digital dele.
  const semente = out.LN_FABRICA_SEMENTE;
  delete out.LN_FABRICA_SEMENTE;
  if (semente) {
    if (semente.length < 32) throw new Error('LN_FABRICA_SEMENTE precisa de 32 caracteres ou mais');
    const token = sha256(`ln:fabrica:v1:${semente}`);
    if (app === 'workers') out.LN_FABRICA_SERVICE_TOKEN ??= token; else out.LN_FABRICA_SERVICE_TOKEN_SHA256 ??= sha256(token);
  }
  return { app, env: out };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = process.cwd();
  let r;
  try { r = ambienteDaImagem(process.env, JSON.parse(readFileSync(join(root, 'release.json'), 'utf8'))); } catch (e) {
    console.error(`[start-imagem] não sobe: ${e.message}`);
    process.exit(1);
  }
  const { app, env } = r;
  if (app === 'web') mkdirSync('/app/next-cache', { recursive: true }); // única pasta gravável que o Next usa (ver Dockerfile)
  const guarda = spawnSync(process.execPath, ['infra/scripts/guard-env.mjs'], { cwd: root, env, stdio: 'inherit' });
  if (guarda.status !== 0) process.exit(guarda.status ?? 1);
  const args = app === 'web' ? ['infra/scripts/start-web.mjs', '--port', String(env.PORT || 80)] : ['apps/workers/dist/index.js'];
  const filho = spawn(process.execPath, args, { cwd: root, env, stdio: 'inherit' });
  for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => filho.kill(s));
  filho.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
}

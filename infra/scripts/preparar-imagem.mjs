#!/usr/bin/env node
// Gera o release.json DENTRO da montagem da imagem Docker (infra/imagem), sem o pacote ZIP.
// Commit: o GitHub grava o SHA em infra/imagem/commit.txt (export-subst no .gitattributes). Fora do GitHub (ensaio local) vale LN_COMMIT
// e, sem ela, um SHA-1 do conteúdo: continua sendo um identificador único do que está rodando, e o release.json diz qual foi a origem.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const SHA = /^[0-9a-f]{40}$/;

function hashDoConteudo(root) {
  const h = createHash('sha1');
  const fora = new Set(['node_modules', '.git', 'dist', 'release.json']);
  (function walk(dir, rel) {
    for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      if (fora.has(e.name) || e.name.startsWith('.next')) continue;
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p, `${rel}${e.name}/`);
      else if (e.isFile()) h.update(`${rel}${e.name}\0`).update(readFileSync(p));
    }
  })(root, '');
  return h.digest('hex');
}

/** Conteúdo do release.json da imagem. */
export function releaseDaImagem({ root, env = process.env }) {
  const site = JSON.parse(readFileSync(join(root, 'infra/imagem/site.json'), 'utf8'));
  const url = new URL(site.siteUrl);
  if (url.protocol !== 'https:' || url.origin !== site.siteUrl) throw new Error(`infra/imagem/site.json: siteUrl precisa ser https e sem barra no fim (${site.siteUrl})`);
  const gravado = readFileSync(join(root, 'infra/imagem/commit.txt'), 'utf8').trim();
  const informado = String(env.LN_COMMIT ?? '').trim();
  const [commit, origem] = SHA.test(gravado) ? [gravado, 'github'] : SHA.test(informado) ? [informado, 'LN_COMMIT'] : [hashDoConteudo(root), 'conteudo'];
  return {
    commit, origem: `imagem docker (commit: ${origem})`, perfil: 'production', appEnv: 'production', siteUrl: site.siteUrl,
    vitrine: false, indexavel: site.indexavel === true, flagsLigadas: [], buildLeve: true, semTypecheckNoBuild: true, tipo: 'imagem', gaId: site.gaId ?? null,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = releaseDaImagem({ root: process.cwd() });
  writeFileSync('release.json', JSON.stringify(r, null, 2) + '\n');
  console.log(`[preparar-imagem] commit ${r.commit} (${r.origem}), site ${r.siteUrl}, indexavel=${r.indexavel}`);
}

# CityNews

Portal de notícias de Cuiabá, região e Mato Grosso, com redação automática e um painel só para administrador.

O código nasceu da estrutura do Loyalty News e roda separado dele: outro repositório, outro banco, outra publicação. O pedido do proprietário e a leitura que foi feita dele estão em [`docs/decisoes.md`](docs/decisoes.md), decisão CN-01.

## O que tem aqui

| Pasta | O que é |
|---|---|
| `apps/web` | Next.js: portal público em `app/(portal)`, painel em `app/studio`, API em `app/api` |
| `apps/workers` | processo que coleta, redige, checa e publica, e cuida das rotinas (agenda, medição, limpeza) |
| `packages/editorial` | fontes, regras de texto, coletor e pipeline da redação |
| `packages/contracts` | editorias, flags e formatos de dados usados por todos |
| `packages/db` | tabelas e migrações (Postgres, Drizzle) |
| `packages/auth` | entrada do administrador, com senha e código do autenticador |
| `packages/commercial`, `growth`, `analytics`, `modelops`, `ui` | anúncios, redes sociais, medição, gasto com modelos e componentes visuais |
| `infra` | empacotamento, publicação na Vertra, backup e verificações |

Editorias: Cuiabá, Mato Grosso, Política, Economia, Agro, Segurança, Serviços, Esportes, Cultura e Brasil.

Os nomes internos (`@ln/`, variáveis `LN_*`, classes `ln-*`) são os do projeto de origem, de propósito: assim uma correção feita lá pode ser trazida para cá sem reescrever.

## O que ficou de fora

Cadastro e login de leitor, newsletter, comentários e qualquer papel do painel que não seja admin. Também não vieram as áreas próprias do mercado de fidelidade (programas, campanhas de pontos, market data, Intelligence e estudos).

## Rodar localmente

Precisa de Node 22 ou mais novo.

```sh
npm ci
npm run dev          # portal com dados de exemplo em http://localhost:3000
npm run lint
npm run typecheck
npm test
node --test "infra/tests/**/*.test.mjs"
```

Para usar banco de verdade: `PORTAL_SOURCE=api`, `DATABASE_URL` e `BETTER_AUTH_SECRET`. A lista completa de variáveis, só com os nomes, está em [`infra/vertra/env-contract.json`](infra/vertra/env-contract.json). Nenhum valor secreto entra no repositório.

## Publicar

O passo a passo está em [`infra/docs/deploy-vertra.md`](infra/docs/deploy-vertra.md). Ordem da primeira vez:

1. Criar Postgres e Redis, e os dois aplicativos (site e worker).
2. Preencher as variáveis e ligar `LN_DB_MIGRATE_ON_BOOT=on` no worker, que cria as tabelas ao subir.
3. Criar o administrador com `prod-admin` (pede e-mail, senha e o código do autenticador no terminal).
4. Gravar `true` na variável `SITE_NO_AR` do repositório, o que liga os monitores. O endereço vigiado fica em `.github/workflows/monitor-producao.yml`.

Enquanto o site estiver num endereço provisório, ele pede aos buscadores para não ser indexado. O domínio próprio muda isso.

## Versão anterior

O aplicativo antigo do CityNews está no histórico deste repositório, no commit `6b3afa59d8c7c089796d561190b30146e5724bbc`.

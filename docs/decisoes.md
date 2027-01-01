# Decisões do proprietário

Cada decisão tem um código `CN-NN`. O código aparece nas flags (`packages/contracts/src/flags.ts`), na lista de fontes e nos registros de auditoria.

## CN-01

**Data:** 01/01/2027. **Pedido, nas palavras do proprietário:**

> Preciso replicar toda a estrutura do loyaltynews, com excessão dos logins e funções de usuário atrelados (mantendo somente admin e aprimorando todo ele) para o projeto citynews, publicando as notícias de Cuiabá e região, mto grosso e itens ligados ao MT com relevância nacional ou fatos relevantea

**Como foi lido:** o CityNews é um portal separado, com código, banco e publicação próprios. O Loyalty News não muda.

**O que isso liga em produção:** portal, redação automática (coleta, redação, checagem e publicação), agenda, formulário comercial, anúncios e medição própria de visitas.

**O que fica desligado:** cadastro e login de leitor, newsletter, posts automáticos em redes sociais (o CityNews ainda não tem página própria ligada) e todo papel do painel que não seja admin.

### Fontes da redação automática

A lista abaixo foi proposta no pull request de criação do CityNews e passa a valer quando o proprietário mescla esse pull request.

| Fonte | Como é lida |
|---|---|
| Prefeitura de Várzea Grande, IFMT, Câmara dos Deputados, Agência Senado | feed oficial |
| HNT, RDNews, O Documento, Só Notícias, Circuito Mato Grosso, Primeira Página, Muvuca Popular | feed do veículo |
| Notícias Agrícolas, Agência Brasil | feed do veículo; só entra pauta que cita Mato Grosso |

Ficam cadastrados e desligados: MidiaNews, FolhaMax e Aprosoja MT, que só têm mapa do site. Não foram cadastrados os sites que bloqueiam robôs de IA ou respondem com recusa; a relação está no comentário de `packages/editorial/src/sources/seed.ts`.

**Regras de texto que continuam valendo:** redação própria, crédito no bloco "Fontes", limite de cópia, checagem por modelo diferente do redator e correção pública.

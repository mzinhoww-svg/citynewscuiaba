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

## CN-02

**Data:** 02/01/2027. **Pedido, nas palavras do proprietário:**

> 3 as editorias precisam ser repensadas para máquina rodar as notícias locais, repercutir os portais locais.. são editorias muitos diferentes

**Como foi lido:** as editorias partem do que os portais de Cuiabá e do estado cobrem de fato (menus e feeds de HNT, RDNews, O Documento, Só Notícias, Circuito Mato Grosso, Primeira Página, MidiaNews, FolhaMax e Muvuca Popular, lidos em 01/01/2027), e a redação automática acompanha esses portais.

**Editorias (12):** Cuiabá e Região, Interior de MT, Política, Polícia, Justiça, Economia, Agro, Meio Ambiente, Saúde e Serviços, Esportes, Cultura e Lazer, MT no Brasil. A barra do portal mostra Cuiabá, Política, Polícia, Interior, Agro e Esportes; as outras ficam no menu.

**Regras de pauta:**

- O fato que mais portais deram vem primeiro. Cada matéria junta até quatro fontes do mesmo fato, mesmo com títulos diferentes, e não junta fatos de cidades diferentes.
- Fato que já saiu no CityNews não é redigido de novo quando outro portal publica depois.
- Artigo de opinião, coluna, nota de bastidor, horóscopo, loteria, receita e bem-estar não viram pauta.
- Só entra notícia publicada na fonte há até 2 dias. Rodada a cada 30 minutos, até 30 publicações e 60 tentativas por dia, sempre dentro do teto mensal de US$ 150.

**Primeiro administrador:** criado em `/studio/primeiro-acesso`, com o código da variável `LN_PRIMEIRO_ACESSO` que o proprietário escolhe na hospedagem. A página só existe enquanto não há administrador com verificação em duas etapas.

/**
 * Conteúdo das páginas institucionais. Textos jurídicos são MINUTAS: dependem de validação jurídica e nunca afirmam fatos não definidos
 * (empresa responsável, endereço, nome do encarregado, e-mail, redes, o que a hospedagem registra de IP). Ver `contato.ts`.
 */
import { CANAL, EMPRESA } from './contato';

export interface InfoSection {
  heading: string;
  /** Âncora da seção (ex.: /privacidade#cookies). */
  id?: string;
  paragraphs?: string[];
  items?: string[];
}
export interface InfoDoc {
  slug: string;
  title: string;
  lead: string;
  /** Meta description, quando o `lead` é curto demais para a busca. Só diz o que as seções trazem. */
  descricao?: string;
  /** Presente em minutas jurídicas a validar. */
  draftNotice?: string;
  sections: InfoSection[];
}

const DRAFT =
  'Minuta v0.1 sujeita à validação jurídica antes do lançamento. Registro de versão e última atualização será exibido quando o texto for aprovado.';

const RESPONSAVEL = EMPRESA
  ? `${EMPRESA.razaoSocial}, CNPJ ${EMPRESA.cnpj}`
  : null;
const EMPRESA_TXT = RESPONSAVEL
  ? `Empresa responsável: ${RESPONSAVEL}.`
  : 'A razão social e o CNPJ da empresa responsável serão informados nesta página.';

export const INFO_DOCS: Record<string, InfoDoc> = {
  sobre: {
    slug: 'sobre',
    title: 'Quem somos',
    lead: 'O CityNews é o portal de notícias de Cuiabá, da região e de Mato Grosso. Notícia, agenda e serviço no mesmo lugar, com a fonte de cada informação à vista.',
    sections: [
      {
        heading: 'O que cobrimos',
        paragraphs: [
          'Cuiabá, Várzea Grande e a Baixada Cuiabana; os municípios de Mato Grosso; e os fatos nacionais que mexem com a vida no estado. São 12 editorias: Cuiabá e Região, Interior de MT, Política, Polícia, Justiça, Economia, Agro, Meio Ambiente, Saúde e Serviços, Esportes, Cultura e Lazer e MT no Brasil.',
        ],
      },
      {
        heading: 'Assinatura',
        paragraphs: [
          'As matérias são assinadas pela instituição, como Redação CityNews. A assinatura é institucional: não criamos repórteres, entrevistas ou apuração presencial que não existam.',
        ],
      },
      {
        heading: 'De onde vem a informação',
        paragraphs: [
          'Priorizamos fontes públicas e oficiais: prefeituras, governo do estado, Assembleia, tribunais, Ministério Público, universidades e entidades. Também acompanhamos os veículos da região. Cada matéria lista as fontes, com link e data.',
        ],
      },
      {
        heading: 'Independência',
        paragraphs: [
          'Publicidade e conteúdo patrocinado são sempre identificados e não influenciam a pauta editorial. Posições de destaque editorial não são vendidas.',
        ],
      },
      {
        heading: 'Fale com a gente',
        paragraphs: [`Correções, direito de resposta, sugestões de pauta e pedidos sobre dados pessoais: ${CANAL}. Veja também a página de contato.`],
      },
    ],
  },
  'politica-editorial': {
    slug: 'politica-editorial',
    title: 'Política editorial',
    lead: 'Princípios que orientam o que publicamos e como separamos jornalismo de publicidade.',
    sections: [
      {
        heading: 'Princípios',
        items: [
          'Rigor: fatos atribuídos e verificáveis, com contexto local e sem sensacionalismo.',
          'Independência: decisões editoriais são separadas das comerciais.',
          'Transparência: autoria institucional verdadeira, fontes expostas, correções visíveis.',
          'Responsabilidade: dados pessoais só são publicados quando relevantes, verificados e com base legal.',
        ],
      },
      {
        heading: 'O que é notícia aqui',
        paragraphs: [
          'Publicamos o que acontece em Cuiabá, na região e em Mato Grosso, e o que acontece no país quando há efeito concreto no estado. Fato nacional sem ligação com Mato Grosso fica de fora.',
        ],
      },
      {
        heading: 'Polícia, Justiça e vítimas',
        items: [
          'Quem é investigado ou acusado é tratado como tal: a culpa só é afirmada depois de decisão definitiva da Justiça.',
          'Não identificamos crianças e adolescentes envolvidos em crimes, nem vítimas de violência sexual.',
          'Não publicamos imagem de corpos nem detalhes que sirvam só para chocar. Em casos de suicídio, não descrevemos o método.',
        ],
      },
      {
        heading: 'Eleições e política',
        paragraphs: ['Não recomendamos voto nem publicamos conteúdo de campanha como notícia. Pesquisa eleitoral só entra com instituto, registro, período e margem de erro informados na fonte.'],
      },
      {
        heading: 'Fontes e atribuição',
        items: [
          'Toda matéria lista as fontes usadas, com link, e atribui cada afirmação a quem a fez.',
          'Números, datas, valores e citações só entram no texto quando constam na fonte. O que não está na fonte não é afirmado.',
          'Citação literal é curta, entre aspas e atribuída. Não copiamos o texto das fontes nem o disfarçamos trocando palavras.',
        ],
      },
      {
        heading: 'Autoria',
        paragraphs: [
          'As matérias levam a assinatura Redação CityNews. Não inventamos autores, entrevistas, falas ou métricas. A equipe editorial responde pelo que é publicado.',
        ],
      },
      {
        heading: 'Formatos',
        paragraphs: [
          'Notícia, Plantão, análise, entrevista, opinião, conteúdo patrocinado e cobertura de evento. O formato é identificado em cada card e página. Entrevistas só são declaradas quando realizadas; opinião é assinada por autor consentido.',
        ],
      },
      {
        heading: 'Imagens e ilustrações',
        paragraphs: [
          'Imagens são publicadas com crédito e link para a origem. Quando uma matéria não tem imagem, a vitrine pode exibir uma ilustração conceitual, sempre rotulada como "Ilustração conceitual" e creditada ao CityNews; ela não é registro de um fato.',
        ],
      },
      {
        heading: 'Conteúdo patrocinado',
        paragraphs: ['Sempre rotulado de forma ostensiva no card, na página e nas redes. Conteúdo patrocinado não é produzido pela redação.'],
      },
      {
        heading: 'Erros e correções',
        paragraphs: ['Erros são corrigidos de forma visível. Veja como pedir correção e como funciona o direito de resposta na página de correções.'],
      },
    ],
  },
  correcoes: {
    slug: 'correcoes',
    title: 'Direitos, créditos e correções',
    lead: 'Como corrigimos erros, creditamos materiais e tratamos pedidos de titulares e autores.',
    sections: [
      {
        heading: 'Correções',
        paragraphs: [
          'Erros factuais são corrigidos e registrados no histórico da matéria, com data e descrição do que mudou. Em caso de dúvida sobre um dado, preferimos retirar ou corrigir a manter.',
        ],
      },
      {
        heading: 'Direito de resposta e pedidos de remoção',
        paragraphs: [
          `Pessoas e empresas citadas podem pedir correção de um dado, remoção de um dado ou direito de resposta pelo ${CANAL}. Diga o endereço da matéria, o trecho e o que precisa mudar. Cada pedido é analisado pela redação, e a decisão e a data ficam registradas. Quando a resposta é cabível, ela é publicada junto da matéria.`,
        ],
      },
      {
        heading: 'Créditos e direitos autorais',
        paragraphs: [
          `Todo material de terceiros é creditado. Titulares e autores que identificarem uso indevido podem enviar notificação pelo ${CANAL}; analisamos, retiramos quando cabível e mantemos registro do prazo e da decisão.`,
        ],
      },
      {
        heading: 'Histórico de correções',
        paragraphs: ['Cada correção aparece na própria matéria, com data e descrição, em “Histórico de correções”. Esta página ainda não reúne as correções numa lista.'],
      },
    ],
  },
  privacidade: {
    slug: 'privacidade',
    title: 'Privacidade e LGPD',
    lead: 'Como tratamos dados pessoais de leitores, anunciantes e pessoas citadas.',
    draftNotice: 'Minuta v1.0, sujeita à validação jurídica.',
    sections: [
      {
        heading: '1. Quem responde pelos seus dados',
        paragraphs: [
          RESPONSAVEL
            ? `O controlador dos dados pessoais tratados neste portal é a ${RESPONSAVEL}.`
            : 'A empresa controladora dos dados, com razão social e CNPJ, e a pessoa encarregada ainda não foram informadas e serão identificadas aqui.',
          `O canal para falar sobre privacidade é o ${CANAL}.`,
        ],
      },
      {
        heading: '2. Quais dados tratamos',
        items: [
          'Leitura do portal: dados técnicos de acesso necessários ao funcionamento e à segurança. O leitor não precisa de conta nem de cadastro. A medição de audiência pelo Google Analytics depende da sua escolha; a contagem própria é agregada e sem cookie (item 7).',
          'Direito de resposta e correção: matéria, trecho contestado, data e histórico do pedido, nome, contato (se informado), texto enviado e, se houver, a verificação de identidade (item 4).',
          'Pedido de proposta ou de mídia kit: nome, empresa, e-mail, WhatsApp (opcional), objetivo, mensagem (opcional), data, hora e situação do pedido.',
          'Contatos comerciais registrados pela nossa equipe: nome, e-mail, WhatsApp, cargo, base legal, data e quem registrou.',
          'Sugestão de evento para a agenda: os dados do evento e o contato de quem sugeriu, quando informado.',
          'Painel interno: dados das pessoas autorizadas a publicar e um código do e-mail digitado em cada tentativa de acesso (item 6).',
        ],
      },
      {
        heading: '3. Pedidos comerciais',
        paragraphs: [
          'Usamos os dados para responder ao pedido de proposta ou de mídia kit e conduzir a negociação. A base legal são os procedimentos preliminares a um contrato, a seu pedido (LGPD, art. 7º, V). Não vendemos esses dados.',
          'O sistema apaga automaticamente o pedido que não foi marcado como convertido nem ligado a uma conta de empresa: depois de 12 meses sem alteração no pedido ou na oportunidade ligada a ele, ou, se foi descartado, 30 dias depois do descarte.',
          'O pedido que a equipe marcou como convertido, ou ligou a uma conta de empresa, não é apagado automaticamente. Cada limpeza que apaga algum pedido registra na auditoria apenas as quantidades.',
          `Para pedir a exclusão antes desses prazos, use o ${CANAL}; o atendimento é manual.`,
        ],
      },
      {
        heading: '4. Correção, remoção e direito de resposta',
        paragraphs: [
          `Os pedidos chegam pelo ${CANAL}. Quando o pedido é registrado no sistema, guardamos a matéria, o trecho contestado, a data, o histórico do caso, o nome, o contato (se informado) e o texto enviado. Se confirmarmos sua identidade, registramos como e por quem; esse registro entra numa auditoria que não é apagada. Ainda não há prazo definido nem rotina de exclusão para o pedido.`,
          'Se o direito de resposta for aceito, publicamos junto da matéria um aviso datado, que pode trazer o seu nome e o texto enviado.',
        ],
      },
      {
        heading: '5. Seus direitos',
        paragraphs: [
          `A LGPD garante, entre outros, confirmação de tratamento, acesso, correção, anonimização, portabilidade, eliminação e revogação do consentimento. Para exercê-los, use o ${CANAL}. O atendimento é manual, e alguns registros, como a auditoria, não são apagados. Para mudar sua escolha sobre cookies, use "Preferências de cookies" no rodapé.`,
        ],
      },
      {
        heading: '6. Painel interno',
        paragraphs: [
          'Para as pessoas autorizadas a publicar, guardamos nome, e-mail, situação de bloqueio, a senha em forma protegida (hash), os dados do segundo fator, o token da sessão e a identificação do navegador usado. A sessão não guarda o endereço IP e vale por até 30 dias, contados da entrada ou da última renovação feita durante o uso.',
          'Cada tentativa de login (certa, errada ou bloqueada) grava na auditoria um código no lugar do e-mail digitado, mesmo que não exista conta com ele. Esse código é um pseudônimo e continua sendo dado pessoal.',
          'A auditoria registra quem fez o quê: autor, ação, item afetado e detalhes. Senhas, códigos de acesso e textos com endereço de e-mail são removidos. Essas linhas não são apagadas. Só a administração pode lê-las, e a leitura também é registrada.',
        ],
      },
      {
        heading: '7. Cookies e medição de audiência',
        id: 'cookies',
        paragraphs: [
          'Podemos usar o Google Analytics 4 (Google LLC) para saber quais páginas são lidas e de onde vêm os leitores. Ele só é ativado se você clicar em "Aceitar cookies analíticos". Sem o aceite, ou com o sinal Global Privacy Control ou Do Not Track ligado no navegador, não o carregamos.',
          'Quando ativado, ele grava cookies (como _ga e _ga_<ID>) e envia ao Google dados de navegação e identificadores, que são dados pessoais. Não ativamos sinais de publicidade nem personalização de anúncios. O envio ao Google pode transferir dados para fora do Brasil; a base legal e as garantias dessa transferência ainda serão definidas.',
          'Sua escolha fica guardada no próprio navegador, com a data e a versão da política. Você pode mudá-la pelo link "Preferências de cookies". Revogar interrompe a coleta dali em diante; os cookies já gravados podem ser apagados nas configurações do navegador.',
          'Além disso, o próprio site conta quantas vezes cada página é aberta, sem cookie, sem guardar nada no seu navegador e sem identificar você. A cada página, o navegador envia só o endereço dela (sem parâmetros), a largura da janela e a página de onde você veio; guardamos apenas a soma do dia por página, por tipo de origem e por tipo de aparelho. Não guardamos o seu endereço IP, o navegador nem o horário. Com o Global Privacy Control ou o Do Not Track ligado, nada é enviado.',
        ],
      },
      {
        heading: '8. Segurança e endereço IP',
        paragraphs: [
          'Usamos senha protegida por hash, segundo fator obrigatório no painel e auditoria. Para segurança e prevenção a fraude, com base no legítimo interesse (art. 7º, IX), limitamos tentativas de acesso ao painel por conta e por endereço IP. Os envios públicos ao sistema (pedido de proposta, direito de resposta e sugestão de evento) são limitados por endereço IP.',
          'Essas contagens guardam um código no lugar do e-mail, do contato ou do endereço IP. As contagens sem bloqueio em vigor, iniciadas há mais de 24 horas, são apagadas automaticamente. O registro de auditoria também pode guardar um código do endereço IP, nunca o número: esse código é apagado depois de 12 meses.',
          'As empresas que fazem o site funcionar podem registrar o IP nos registros de acesso delas; o que guardam e por quanto tempo ainda será confirmado. Nenhum sistema é infalível.',
        ],
      },
      {
        heading: '9. Quem mais processa os dados',
        paragraphs: [
          'O site usa a hospedagem e os bancos de dados da Vertra. O Google recebe dados de medição quando você aceita. Os países de processamento, os contratos e a existência e o prazo de cópias de segurança ainda serão confirmados. Também será confirmado se nomes de pessoas citadas passam por fornecedores de inteligência artificial na produção das matérias.',
        ],
      },
      {
        heading: '10. Alterações',
        paragraphs: ['Versão 1.0, de 01/01/2027: primeira versão do CityNews.'],
      },
    ],
  },
  termos: {
    slug: 'termos',
    title: 'Termos de uso',
    lead: 'Condições para acessar e usar o conteúdo do portal.',
    descricao: 'Condições para acessar e usar o conteúdo do portal: citação com crédito e link, natureza das informações, publicidade e responsabilidade.',
    draftNotice: DRAFT,
    sections: [
      {
        heading: 'Uso do conteúdo',
        paragraphs: ['O conteúdo do CityNews é protegido por direitos autorais. É permitido citar com crédito e link; reprodução integral exige autorização. Textos, dados e fontes de terceiros citados em nossas matérias pertencem aos seus titulares.'],
      },
      {
        heading: 'Natureza das informações',
        paragraphs: ['As informações têm caráter jornalístico e informativo e não substituem orientação médica, jurídica ou financeira. Prazos, vagas, horários e preços mudam: confira sempre na fonte citada antes de decidir.'],
      },
      {
        heading: 'Publicidade e links',
        paragraphs: ['Anúncios e conteúdos patrocinados são identificados. Links para sites de terceiros não significam endosso, e não respondemos pelo conteúdo deles.'],
      },
      {
        heading: 'Responsabilidade',
        paragraphs: ['Corrigimos erros quando os identificamos ou quando nos são informados, nos termos da política de correções. O portal pode ficar indisponível temporariamente por manutenção ou falha.'],
      },
      { heading: 'Empresa', paragraphs: [EMPRESA_TXT] },
      {
        heading: 'Alterações',
        paragraphs: ['Os termos serão versionados; a versão vigente e a data de atualização serão exibidas nesta página.'],
      },
    ],
  },
  publicidade: {
    slug: 'publicidade',
    title: 'Política de publicidade e independência editorial',
    lead: 'Como a publicidade convive com a independência editorial.',
    descricao: 'Como a publicidade convive com a independência editorial: decisões separadas, anúncios com rótulo claro e ranking editorial que não se vende.',
    draftNotice: DRAFT,
    sections: [
      {
        heading: 'Separação',
        paragraphs: ['Decisões editoriais e comerciais são separadas. Anunciantes não aprovam, alteram ou antecipam conteúdo editorial.'],
      },
      {
        heading: 'Identificação',
        paragraphs: ['Anúncios e conteúdos patrocinados têm rótulo claro. Posições de ranking editorial (Em alta, Destaques) não são vendidas; destaque pago aparece em componente separado e identificado.'],
      },
      {
        heading: 'Poder público e campanhas',
        paragraphs: ['Publicidade de órgãos públicos segue a mesma regra: tem rótulo e não muda a cobertura sobre o anunciante.'],
      },
      { heading: 'Anuncie', paragraphs: ['Veja formatos e como falar com o comercial no mídia kit.'] },
    ],
  },
  contato: {
    slug: 'contato',
    title: 'Contato',
    lead: 'Fale com a redação ou o comercial e trate de privacidade e dados pessoais.',
    sections: [
      {
        heading: 'Canal de atendimento',
        paragraphs: [
          `Redação, comercial, direito de resposta e dados pessoais: ${CANAL}.`,
          'Para receber uma proposta de anúncio, use também o formulário da página Anuncie.',
        ],
      },
      {
        heading: 'Assuntos',
        items: [
          'Redação: sugestões de pauta, correções e direito de resposta.',
          'Comercial: propostas e mídia kit.',
          'Titulares de dados: pedidos de acesso, retificação e supressão.',
          'Direitos autorais: notificações de autores e titulares.',
        ],
      },
      { heading: 'Empresa', paragraphs: [EMPRESA_TXT] },
    ],
  },
};

export const INFO_SLUGS = Object.keys(INFO_DOCS);

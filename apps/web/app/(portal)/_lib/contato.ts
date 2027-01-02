/**
 * Canais de contato do CityNews. O e-mail e a empresa responsável (razão social e CNPJ) ainda não foram informados pelo proprietário:
 * ficam nulos e as páginas não os afirmam. Ao receber os dados, preencher aqui basta (rodapé, contato, privacidade e termos leem daqui).
 */
export const CONTATO_EMAIL: string | null = null;
export const EMPRESA: { razaoSocial: string; cnpj: string } | null = null;

/** WhatsApp já publicado no site anterior do CityNews. */
export const CONTATO_WHATSAPP = { numero: '(65) 99622-7110', url: 'https://wa.me/5565996227110' } as const;

/** Como citar o canal em texto corrido: "pelo ..." / "escreva para o ...". */
export const CANAL = CONTATO_EMAIL ? `e-mail ${CONTATO_EMAIL}` : `WhatsApp ${CONTATO_WHATSAPP.numero}`;

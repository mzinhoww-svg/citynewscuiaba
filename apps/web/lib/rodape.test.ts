import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SiteFooter } from '../app/(portal)/_components/SiteFooter';
import { CONTATO_WHATSAPP } from '../app/(portal)/_lib/contato';

const html = async () => renderToStaticMarkup((await SiteFooter()) as ReactElement);
const links = (h: string) => [...h.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]);
const redes = /linkedin\.com|instagram\.com|facebook\.com|twitter\.com|(?<![a-z])x\.com|youtube\.com|tiktok\.com|threads\.net|t\.me\//i;

describe('rodapé', () => {
  it('não aponta rede social enquanto o CityNews não tem página própria confirmada', async () => {
    expect(links(await html()).filter((a) => redes.test(a))).toEqual([]);
  });
  it('o contato é o WhatsApp informado pelo proprietário', async () => {
    const wa = links(await html()).filter((a) => a.includes('wa.me'));
    expect(wa).toHaveLength(1);
    expect(wa[0]).toContain(`href="${CONTATO_WHATSAPP.url}"`);
  });
  it('não inventa empresa nem CNPJ e não oferece conta nem cadastro de leitor', async () => {
    const h = await html();
    expect(h).not.toMatch(/CNPJ|LTDA/);
    expect(h).not.toMatch(/href="\/(conta|newsletter|pro|executivos|indicadores)["/]/);
    expect(h).toContain('href="/studio/entrar"');
  });
});

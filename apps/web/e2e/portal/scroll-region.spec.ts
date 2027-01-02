import { expect, test } from '@playwright/test';

/**
 * Toda região de rolagem do portal (.pt-scroll) é o bloco de contenção dos filhos absolutos (texto só para leitor de tela, .pt-sr):
 * a página não pode passar da largura da tela a 390 px, com as tabelas largas rolando dentro do próprio quadro.
 * (P1-1 da revisão visual do staging 56e4cdc; dono do perfil de pessoa: Frontend 2, 4aa8e52.)
 */
const mode = process.env.PORTAL_MODE ?? 'empty';
const PAGINAS = [
  '/midia-kit',
] as const;

test.describe('regiões de rolagem a 390 px', () => {
  test.skip(mode !== 'mock', 'precisa de mídia kit (fixtures MOCK)');

  for (const rota of PAGINAS) {
    test(`${rota}: toda .pt-scroll é position: relative e a página não passa de 390 px`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      expect((await page.goto(rota))?.status()).toBe(200);
      await page.waitForLoadState('load');
      await expect(page.locator('.pt-scroll').first()).toBeVisible();
      const r = await page.evaluate(() => {
        // Região que rola de lado por dentro: as tabelas (.pt-scroll) e a fileira de atalhos do mídia kit.
        const rola = (e: Element): boolean => { for (let p: Element | null = e; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return true; return false; };
        return ({
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
        estaticas: [...document.querySelectorAll('.pt-scroll')].filter((e) => getComputedStyle(e).position !== 'relative').length,
        total: document.querySelectorAll('.pt-scroll').length,
        alem: [...document.querySelectorAll('body *')]
          .filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && !rola(e))
          .map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]}`),
      }); });
      expect(r.total).toBeGreaterThan(0);
      expect(r.estaticas, 'região de rolagem sem position: relative').toBe(0);
      expect(r.sw, `scrollWidth ${r.sw} > ${r.cw}`).toBeLessThanOrEqual(r.cw);
      expect(r.alem, 'elementos além da borda fora de uma região de rolagem').toEqual([]);
    });
  }
});

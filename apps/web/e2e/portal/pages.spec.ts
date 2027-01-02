import { expect, test } from '@playwright/test';
import path from 'node:path';

const mode = (process.env.PORTAL_MODE ?? 'empty') as 'empty' | 'mock';
const SHOTS = path.resolve(import.meta.dirname, '..', 'screenshots', mode);

interface PageSpec {
  name: string;
  path: string;
  /** Texto que deve aparecer no estado vazio (modo empty). */
  empty?: RegExp;
}

const PAGES: PageSpec[] = [
  { name: 'home', path: '/', empty: /Em breve: primeiras matérias/ },
  { name: 'noticias', path: '/noticias', empty: /Em breve: primeiras matérias/ },
  { name: 'flash', path: '/flash', empty: /Nenhuma nota do Plantão publicada/ },
  { name: 'analises', path: '/analises', empty: /Nenhuma análise publicada/ },
  { name: 'entrevistas', path: '/entrevistas', empty: /Nenhuma entrevista publicada/ },
  { name: 'opiniao', path: '/opiniao', empty: /Nenhum artigo de opinião publicado/ },
  { name: 'em-alta', path: '/em-alta', empty: /Ranking em formação/ },
  { name: 'busca', path: '/busca' },
  { name: 'agenda', path: '/agenda', empty: /Nenhum evento verificado por enquanto/ },
  { name: 'midia-kit', path: '/midia-kit' },
  { name: 'sobre', path: '/sobre' },
  { name: 'politica-editorial', path: '/politica-editorial' },
  { name: 'correcoes', path: '/correcoes' },
  { name: 'privacidade', path: '/privacidade' },
  { name: 'termos', path: '/termos' },
  { name: 'publicidade', path: '/publicidade' },
  { name: 'contato', path: '/contato' },
];

const EDITORIAS = [
  'economia', 'politica', 'cuiaba', 'agro', 'cultura',
  'esportes', 'servicos', 'policia', 'justica', 'meio-ambiente', 'brasil', 'interior',
].map((slug) => ({ name: `editoria-${slug}`, path: `/editoria/${slug}`, empty: /Ainda não há matérias nesta editoria/ }) as PageSpec);

for (const p of [...PAGES, ...EDITORIAS]) {
  test(`página ${p.name} renderiza sem erros e gera screenshot`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    // A medição própria grava no banco, que esta rodada não tem: sem isto a resposta 503 dela viraria erro de toda página.
    await page.route('**/api/analytics/collect', (r) => r.fulfill({ status: 204 }));

    const res = await page.goto(p.path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/CityNews|Cuiabá|Mato Grosso|\bMT\b/);
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveCount(1);

    if (mode === 'empty' && p.empty) await expect(page.getByText(p.empty).first()).toBeVisible();
    if (mode === 'mock') await expect(page.getByText(/Conteúdo de demonstração — não publicado/)).toBeVisible();

    // Sem rolagem horizontal (responsivo).
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'rolagem horizontal').toBeLessThanOrEqual(1);

    expect(errors, errors.join('\n')).toEqual([]);
    await page.screenshot({ path: path.join(SHOTS, `${info.project.name}-${p.name}.png`), fullPage: true });
  });
}

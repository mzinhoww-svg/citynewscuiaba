import { expect, test } from '@playwright/test';

test('home responde e lista as 12 editorias', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'CityNews' })).toBeVisible();
  // A home real pode repetir o menu (cabeçalho e rodapé/mobile): confere as 12 editorias, não a contagem de itens.
  const nav = page.getByRole('navigation', { name: 'Editorias' }).first();
  for (const nome of ['Cuiabá e Região', 'Interior de MT', 'Política', 'Polícia', 'Justiça', 'Economia', 'Agro', 'Meio Ambiente', 'Saúde e Serviços', 'Esportes', 'Cultura e Lazer', 'MT no Brasil']) {
    await expect(nav.getByText(nome, { exact: true }).first()).toBeVisible();
  }
});

test('studio nega por padrão sem sessão', async ({ page }) => {
  await page.goto('/studio');
  await expect(page).toHaveURL(/\/studio\/entrar/);
  await expect(page.getByRole('heading', { level: 1, name: 'Acesso restrito' })).toBeVisible();
});

test('api/health responde ok com version e env, sem expor flags', async ({ request }) => {
  const r = await request.get('/api/health');
  expect(r.ok()).toBe(true);
  const body = await r.json();
  expect(body).toMatchObject({ status: 'ok', service: 'citynews-web' });
  expect(typeof body.version).toBe('string');
  expect(typeof body.env).toBe('string');
  expect(body).not.toHaveProperty('flagsLigadas');
});

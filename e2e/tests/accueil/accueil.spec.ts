import { expect, test } from '@playwright/test'

test('l’accueil mène à chaque site, sans appeler l’API', async ({
  page,
  baseURL,
}) => {
  const calls: string[] = []
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api')) {
      calls.push(request.url())
    }
  })
  await page.goto('/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'On joue à quoi ?' }),
  ).toBeVisible()
  const port = Number(new URL(baseURL ?? '').port)
  for (const [index, site] of ['Nuzlol', 'Elorace'].entries()) {
    await expect(
      page.getByRole('link', { name: new RegExp(`^${site}`) }),
    ).toHaveAttribute('href', `http://localhost:${port + 1 + index}/`)
  }
  for (const path of ['/', '/mentions']) {
    await page.goto(path)
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    )
    expect(width).toBeLessThanOrEqual(0)
  }
  await page.getByLabel('Langue').selectOption('English')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Legal notice' }),
  ).toBeVisible()
  await page.goto('/nulle-part')
  await expect(page).toHaveURL('/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'What are we playing?' }),
  ).toBeVisible()
  expect(calls).toEqual([])
})

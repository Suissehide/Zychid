import { expect, expectFits, test, wide } from '../../support.ts'

test('accueil, textes et page perdue, en français et en anglais', async ({
  visitor,
}) => {
  const page = await visitor()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const footer = page.getByRole('contentinfo')
  await footer.getByRole('link', { name: 'CGU' }).click()
  await expect(page).toHaveURL('/cgu')
  await footer.getByRole('link', { name: 'Confidentialité' }).click()
  await expect(page).toHaveURL('/confidentialite')
  await footer.getByRole('button', { name: 'English' }).click()
  await expect(footer.getByRole('link', { name: 'Terms' })).toBeVisible()
  await page.reload()
  await expect(footer.getByRole('link', { name: 'Terms' })).toBeVisible()
  await page.goto('/nulle-part')
  await page.getByRole('link', { name: 'Back home' }).click()
  await expect(page).toHaveURL('/')
})

test('aucune page ne déborde en largeur, même avec un pseudo très large', async ({
  visitor,
  player,
}) => {
  const guest = await visitor()
  const { page } = await player('Large')
  await page.goto('/compte')
  await page.getByLabel('Pseudo').fill(wide(16))
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText('Profil enregistré')).toBeVisible()
  const checks = [
    ...['/', '/connexion', '/cgu'].map((path) => [guest, path] as const),
    ...['/', '/compte', '/lier'].map((path) => [page, path] as const),
  ]
  for (const [one, path] of checks) {
    await expectFits(one, path)
  }
})

import { expect, test, unique } from '../../support.ts'
import { createChallenge } from '../elorace/helpers.ts'
import { startRun } from '../nuzlol/helpers.ts'

test('copier le lien pour OBS, puis le lire sans compte, même en privé', async ({
  player,
  visitor,
}, { project }) => {
  const { page, name } = await player('Mira')
  const title = unique('Live')
  if (project.name.startsWith('elorace')) {
    const { id } = await createChallenge(page, title)
    await page.goto(`/defis/${id}`)
  } else {
    await startRun(page, title, { isPrivate: true })
  }
  await page.getByRole('button', { name: 'Ajouter à mon stream' }).click()
  const panel = page.getByRole('dialog', { name: 'Incrustation' })
  await panel.getByLabel('Colonne').check()
  await panel.getByRole('button', { name: 'Copier' }).click()
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toContain('format=colonne')

  const obs = await visitor()
  await obs.goto(link)
  const overlay = obs.getByRole('region', { name: title })
  await expect(overlay).toContainText(
    project.name.startsWith('elorace') ? name : 'victoire',
  )
  // Ni menu, ni fond : le jeu se voit derrière.
  await expect(obs.getByRole('navigation')).toHaveCount(0)
  const background = await obs.evaluate(
    () => getComputedStyle(document.documentElement).backgroundColor,
  )
  expect(background).toBe('rgba(0, 0, 0, 0)')

  await obs.goto('/incrustation/2f1d7c1e-0000-4000-8000-000000000000')
  await expect(obs.getByText('Ce lien ne marche plus')).toBeVisible()
})

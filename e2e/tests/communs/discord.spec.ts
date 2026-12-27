import { expect, test, world } from '../../support.ts'
import { createChallenge } from '../elorace/helpers.ts'
import { startRun } from '../nuzlol/helpers.ts'

const newWebhook = () =>
  `1234567890123${Math.floor(Math.random() * 90_000 + 10_000)}/${'secret_'.repeat(9)}`

test('relier un salon, le tester, le régler, le perdre, le délier', async ({
  player,
}, { project }) => {
  const { page } = await player('Mira')
  const isElorace = project.name.startsWith('elorace')
  let settings = page.locator('main')
  if (isElorace) {
    const { id } = await createChallenge(page, 'La revanche')
    await page.goto(`/defis/${id}/gerer`)
  } else {
    await startRun(page, 'Zen')
  }
  await page.getByRole('button', { name: 'Relier un salon' }).click()
  const panel = page.getByRole('dialog', { name: 'Messages Discord' })
  const link = panel.getByLabel('Lien du salon')
  const submit = panel.getByRole('button', { name: 'Relier le salon' })
  await link.fill('https://discord.gg/ranked')
  await expect(panel.getByRole('alert')).toHaveText(
    'Ça, c’est une invitation Discord',
  )
  await expect(submit).toBeDisabled()

  const webhook = newWebhook()
  await link.fill(`https://discord.com/api/webhooks/${webhook}`)
  await submit.click()
  await expect(panel.getByRole('alert')).toHaveText('Donne un nom au salon')
  await panel.getByLabel('Nom du salon').fill('#ranked')
  await submit.click()
  if (isElorace) {
    settings = panel
  } else {
    await expect(panel).toBeHidden()
  }
  await expect(settings.getByText('#ranked', { exact: true })).toBeVisible()
  await settings
    .getByRole('button', { name: 'Envoyer un message test' })
    .click()
  await expect(settings.getByText('C’est envoyé dans #ranked')).toBeVisible()
  expect(await world.salon(webhook)).toEqual(['Ça marche'])

  const toggle = settings.getByRole('switch', {
    name: isElorace ? 'Citer les joueurs avec @' : 'Un champion est capturé',
  })
  await expect(toggle).not.toBeChecked()
  const saved = page.waitForResponse(
    (response) => response.request().method() === 'PATCH',
  )
  await toggle.click()
  await expect(toggle).toBeChecked()
  expect((await saved).status()).toBe(204)
  await page.reload()
  if (isElorace) {
    await page.getByRole('button', { name: 'Régler' }).click()
  }
  await expect(toggle).toBeChecked()
  // Le lien collé n'est plus nulle part dans la page.
  expect(await page.content()).not.toContain('secret_')

  await world.deleteSalon(webhook)
  await settings
    .getByRole('button', { name: 'Envoyer un message test' })
    .click()
  await expect(
    settings.getByText('Discord refuse nos messages', { exact: true }),
  ).toBeVisible()
  await settings.getByRole('button', { name: 'Relier un autre salon' }).click()
  await settings
    .getByLabel('Lien du salon')
    .fill(`https://discord.com/api/webhooks/${newWebhook()}`)
  await settings.getByLabel('Nom du salon').fill('autre')
  await settings.getByRole('button', { name: 'Relier le salon' }).click()
  await expect(settings.getByText('#autre', { exact: true })).toBeVisible()

  await settings.getByRole('button', { name: 'Délier' }).click()
  await page
    .getByRole('dialog', { name: 'Délier #autre ?' })
    .getByRole('button', { name: 'Délier' })
    .click()
  await expect(page.getByText('Salon délié')).toBeVisible()
  await expect(settings.getByText('#autre', { exact: true })).toHaveCount(0)
})

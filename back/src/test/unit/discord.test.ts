import { readWebhook } from '../../main/domain/discord/channels'
import {
  isLastEvening,
  isNight,
  isTimeZone,
} from '../../main/domain/discord/clock'
import { plain, rankName } from '../../main/domain/discord/texts'
import { createDiscord } from '../../main/infra/discord/client'

const ID = '123456789012345678'
const TOKEN = 'aB3_-'.repeat(12)
const WEBHOOK = `${ID}/${TOKEN}`

describe('lien du salon', () => {
  test('toutes les adresses de Discord donnent le même webhook', () => {
    for (const start of [
      'https://discord.com/api/webhooks',
      'https://discordapp.com/api/webhooks',
      'https://ptb.discord.com/api/v10/webhooks',
    ]) {
      expect(readWebhook(`${start}/${WEBHOOK}`)).toBe(WEBHOOK)
    }
  })

  test('refuse tout le reste', () => {
    for (const link of [
      'https://discord.gg/abcdef',
      `http://discord.com/api/webhooks/${WEBHOOK}`,
      `https://discord.com.pirate.test/api/webhooks/${WEBHOOK}`,
      `https://pirate.test/?https://discord.com/api/webhooks/${WEBHOOK}`,
      `https://discord.com/api/webhooks/${ID}/../../users/@me`,
      `https://moi@discord.com/api/webhooks/${WEBHOOK}`,
    ]) {
      expect(() => readWebhook(link)).toThrow('lien-discord')
    }
  })
})

describe('heure du salon', () => {
  test('rien entre minuit et 9 h, à l’heure du salon', () => {
    // 23 h 30 à Paris en hiver, puis minuit et demi, puis 9 h.
    expect(isNight(new Date('2027-01-10T22:30:00Z'), 'Europe/Paris')).toBe(
      false,
    )
    expect(isNight(new Date('2027-01-10T23:30:00Z'), 'Europe/Paris')).toBe(true)
    expect(isNight(new Date('2027-01-11T08:00:00Z'), 'Europe/Paris')).toBe(
      false,
    )
    expect(isNight(new Date('2027-01-10T23:30:00Z'), 'America/New_York')).toBe(
      false,
    )
    expect(isTimeZone('Europe/Paris')).toBe(true)
    expect(isTimeZone('Mars/Olympus')).toBe(false)
  })

  test('« ça finit demain » part la veille au soir', () => {
    const challenge = {
      startsAt: new Date('2027-01-04T18:00:00Z'),
      endsAt: new Date('2027-01-31T22:59:00Z'),
    }
    const isDue = (now: string, over = {}) =>
      isLastEvening(new Date(now), { ...challenge, ...over }, 'Europe/Paris')
    expect(isDue('2027-01-30T16:30:00Z')).toBe(false)
    expect(isDue('2027-01-30T17:00:00Z')).toBe(true)
    expect(isDue('2027-01-31T17:00:00Z')).toBe(false)
    // Finir à minuit pile, c'est finir la veille.
    const endsAt = new Date('2027-01-31T23:00:00Z')
    expect(isDue('2027-01-30T17:00:00Z', { endsAt })).toBe(true)
    // Un défi d'un jour n'annonce pas sa fin en même temps que son début.
    const startsAt = new Date('2027-01-30T10:00:00Z')
    expect(isDue('2027-01-30T17:00:00Z', { startsAt })).toBe(false)
  })
})

test('un pseudo ne change pas la mise en forme', () => {
  expect(plain('**Mira** [ici]')).toBe('\\*\\*Mira\\*\\* \\[ici\\]')
  const rank = { tier: 'GOLD', division: 'I', leaguePoints: 64 }
  expect(rankName('fr', rank)).toBe('Or I, 64 LP')
  expect(rankName('en', { ...rank, tier: 'MASTER', division: null })).toBe(
    'Master, 64 LP',
  )
})

describe('envoyer', () => {
  const answer = (...statuses: number[]) => {
    const request = jest.fn()
    for (const status of statuses) {
      request.mockResolvedValueOnce(new Response(null, { status }))
    }
    return request
  }
  const message = {
    username: 'Elorace',
    content: '<@1>',
    title: 'Mira prend la 1re place',
    text: 'Or I',
    link: { label: 'Voir le défi', url: 'https://elorace.test/defis/1' },
    mentions: ['1'],
  }
  const bodyOf = (request: jest.Mock, call: number) =>
    JSON.parse(request.mock.calls[call]?.[1].body)

  test('ne cite que les joueurs voulus', async () => {
    const request = answer(204)
    expect(await createDiscord(request).send(WEBHOOK, message)).toBe(true)
    expect(request.mock.calls[0]?.[0]).toBe(
      `https://discord.com/api/v10/webhooks/${WEBHOOK}?with_components=true`,
    )
    expect(bodyOf(request, 0)).toMatchObject({
      allowed_mentions: { parse: [], users: ['1'] },
      embeds: [{ title: message.title, url: message.link.url }],
      components: [{ components: [{ style: 5, label: 'Voir le défi' }] }],
    })
  })

  test('sans lien si Discord refuse l’adresse', async () => {
    const request = answer(400, 204)
    expect(await createDiscord(request).send(WEBHOOK, message)).toBe(true)
    expect(bodyOf(request, 1).components).toBeUndefined()
    expect(bodyOf(request, 1).embeds[0].url).toBeUndefined()
  })

  test('un salon supprimé est un refus, une panne une erreur sans le secret', async () => {
    expect(await createDiscord(answer(404)).send(WEBHOOK, message)).toBe(false)
    expect(await createDiscord(answer(404)).check(WEBHOOK)).toBe(false)
    expect(await createDiscord(answer(200)).check(WEBHOOK)).toBe(true)
    await expect(
      createDiscord(answer(429)).send(WEBHOOK, message),
    ).rejects.toThrow('429')
    const down = jest.fn().mockRejectedValue(new Error(`échec ${WEBHOOK}`))
    const error = await createDiscord(down)
      .send(WEBHOOK, message)
      .catch((one: Error) => one)
    expect(String(error)).not.toContain(TOKEN)
  })
})

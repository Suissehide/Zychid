import { createRiotClient, RiotError } from '@zychid/riot/client'
import { readGame, readResult } from '@zychid/riot/match'
import { readTftGame } from '@zychid/riot/tft'
import type { Match, TftMatch } from '@zychid/riot/types'

const person = (participantId: number, championId: number, over = {}) => ({
  participantId,
  puuid: `p${participantId}`,
  championId,
  win: true,
  kills: 1,
  deaths: 0,
  assists: 1,
  totalMinionsKilled: 150,
  neutralMinionsKilled: 20,
  visionScore: 18,
  teamId: 100,
  gameEndedInEarlySurrender: false,
  totalDamageDealtToChampions: 12_000,
  goldEarned: 9000,
  item0: 3078,
  item1: 0,
  item2: 0,
  item3: 0,
  item4: 0,
  item5: 0,
  ...over,
})

const match = {
  metadata: { matchId: 'EUW1_1' },
  info: {
    queueId: 420,
    gameStartTimestamp: 0,
    gameEndTimestamp: 60_000,
    gameDuration: 60,
    participants: [person(1, 10), person(6, 60), person(7, 70), person(8, 80)],
  },
} satisfies Match

const kill = (killerId: number, victimId: number, helpers: number[] = []) => ({
  type: 'CHAMPION_KILL',
  killerId,
  victimId,
  assistingParticipantIds: helpers,
})

test('distingue les champions tués, ceux aidés à tuer et ceux qui l’ont tué', () => {
  const events = [
    kill(1, 6),
    kill(1, 6),
    kill(2, 7, [1]),
    kill(2, 8),
    kill(8, 1),
    kill(8, 1),
    kill(0, 1),
  ]
  const timeline = { info: { frames: [{ events }] } }
  expect(readGame(match, timeline, 'p1')).toMatchObject({
    championId: 10,
    win: true,
    remake: false,
    kills: [60, 60],
    assists: [60, 70],
    killedBy: [80, 80],
    cs: 170,
    startedAt: 0,
  })
})

test('lit le résultat seul, avec la vision et l’équipe', () => {
  expect(readResult(match, 'p1')).toMatchObject({
    championId: 10,
    kills: 1,
    cs: 170,
    vision: 18,
    teamId: 100,
    endedAt: new Date(60_000),
  })
})

const reply = (status: number, body: unknown = {}, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers })

describe('client Riot', () => {
  test('réessaie une erreur passagère', async () => {
    const request = jest
      .fn()
      .mockResolvedValueOnce(reply(429, {}, { 'retry-after': '0' }))
      .mockResolvedValueOnce(reply(200, ['EUW1_1']))
    const riot = createRiotClient('cle', request)
    expect(await riot.matchIds('euw1', 'p1', 420, new Date(5000))).toEqual([
      'EUW1_1',
    ])
    expect(request.mock.calls[1][0]).toBe(
      'https://europe.api.riotgames.com/lol/match/v5/matches/by-puuid/p1/ids?queue=420&startTime=5&count=100',
    )
  })

  test('un joueur inconnu n’est pas réessayé', async () => {
    const request = jest.fn().mockResolvedValue(reply(404))
    const riot = createRiotClient('cle', request)
    await expect(riot.account('kr', 'a/b', 'KR1')).rejects.toEqual(
      new RiotError(404),
    )
    expect(request).toHaveBeenCalledTimes(1)
    expect(request.mock.calls[0][0]).toContain('asia.api')
    expect(request.mock.calls[0][0]).toContain('/a%2Fb/KR1')
  })

  test('reste sous 20 appels par seconde', async () => {
    const request = jest.fn(() => Promise.resolve(reply(200, [])))
    const riot = createRiotClient('cle', request)
    const start = Date.now()
    await Promise.all(
      Array.from({ length: 21 }, () => riot.leagues('euw1', 'p1')),
    )
    expect(Date.now() - start).toBeGreaterThanOrEqual(900)
  })
})

test('une partie TFT : la place, le trait le plus fourni et les unités les plus équipées', () => {
  const unit = (character_id: string, tier: number, items: number) => ({
    character_id,
    tier,
    rarity: 1,
    itemNames: Array.from({ length: items }, () => 'objet'),
  })
  const tft: TftMatch = {
    metadata: { match_id: 'EUW1_1' },
    info: {
      queue_id: 1100,
      game_datetime: 3_000_000,
      game_length: 2000,
      tft_set_number: 19,
      participants: [
        {
          puuid: 'moi',
          placement: 8,
          level: 7,
          time_eliminated: 1140.6,
          traits: [
            { name: 'Seul', num_units: 1, style: 4, tier_current: 1 },
            { name: 'Éteint', num_units: 5, style: 0, tier_current: 0 },
            { name: 'Bastion', num_units: 4, style: 2, tier_current: 2 },
          ],
          units: [unit('Ahri', 3, 0), unit('Lux', 2, 3), unit('Vi', 1, 0)],
        },
      ],
    },
  }
  expect(readTftGame(tft, 'moi')).toMatchObject({
    placement: 8,
    remake: false,
    set: 19,
    duration: 1141,
    traits: [{ id: 'Bastion', units: 4 }, { id: 'Seul' }],
    units: [{ id: 'Lux' }, { id: 'Ahri' }, { id: 'Vi' }],
    startedAt: new Date(1_000_000),
    endedAt: new Date(3_000_000),
  })
})

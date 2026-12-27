import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { LolGame, Racer, Reading } from './api'
import {
  compare,
  dailyLp,
  duelOf,
  feederOf,
  hours,
  meetings,
  mineOf,
  nameOf,
  picks,
  playersOf,
  pointsOf,
  rankAt,
  records,
  scaleOf,
  smooth,
  statusOf,
  tie,
} from './challenge.ts'

const at = (day: number, hour = 20) => new Date(2027, 0, day, hour).getTime()
let next = 0
const game = (day: number, over: Partial<LolGame> = {}): LolGame => ({
  matchId: `G${++next}`,
  championId: 1,
  win: true,
  kills: 6,
  deaths: 2,
  assists: 6,
  cs: 210,
  vision: 30,
  duration: 1800,
  teamId: 100,
  startedAt: at(day),
  endedAt: at(day) + 1800_000,
  lp: 20,
  ...over,
})
const read = (
  day: number,
  leaguePoints: number,
  division = 'III',
): Reading => ({
  at: at(day, 21),
  tier: 'GOLD',
  division,
  leaguePoints,
})
const racer = (
  id: string,
  over: Partial<Racer<LolGame>> = {},
): Racer<LolGame> => {
  const games = over.games ?? []
  const wins = games.filter(({ win }) => win).length
  const curve = over.curve ?? [read(4, 10)]
  return {
    id,
    userId: id,
    displayName: id,
    alias: null,
    teamId: null,
    account: null,
    avatarUrl: null,
    place: 1,
    move: 0,
    rank: curve.at(-1) ?? null,
    points: 1310,
    start: curve[0] ?? null,
    best: null,
    gain: 0,
    wins,
    losses: games.length - wins,
    streak: 0,
    isFull: false,
    average: null,
    champion: null,
    unit: null,
    live: null,
    games,
    curve,
    ...over,
  }
}

test('à venir, en cours, terminé', () => {
  const dates = { startsAt: '2027-01-04', endsAt: '2027-01-31' }
  assert.equal(statusOf(dates, at(1)), 'upcoming')
  assert.equal(statusOf(dates, at(10)), 'active')
  assert.equal(statusOf(dates, at(1) + 40 * 86_400_000), 'done')
})

test('le rival est juste devant moi, ou derrière si je suis premier', () => {
  const rows = [
    racer('mira', { place: 1, points: 1564, gain: 5 }),
    racer('leo', { place: 2, points: 1480, gain: 40 }),
    racer('tom', { place: 3, points: 1400, gain: 10 }),
    racer('eliott', { place: null, points: null, gain: null }),
  ]
  const names = (id?: string) => {
    const duel = duelOf(rows, 'final', id)
    return duel && [duel.left.id, duel.right.id, duel.gap, duel.kind]
  }
  assert.deepEqual(names('leo'), ['mira', 'leo', 84, 'behind'])
  assert.deepEqual(names('mira'), ['leo', 'mira', 84, 'ahead'])
  assert.deepEqual(names(), ['mira', 'leo', 84, 'watch'])
  assert.deepEqual(names('eliott'), ['mira', 'leo', 84, 'watch'])
  assert.equal(duelOf(rows, 'progress', 'leo')?.gap, 35)
  assert.equal(duelOf(rows.slice(0, 1), 'final', 'mira'), null)
})

test('mes deux comptes : le meilleur contre un autre joueur, jamais contre moi', () => {
  const rows = [
    racer('leo', { place: 1, points: 1500 }),
    racer('soir', { place: 2, points: 1450, userId: 'leo', alias: 'soir#1' }),
    racer('mira', { place: 3, points: 1400 }),
  ]
  const duel = duelOf(rows, 'final', 'leo')
  assert.deepEqual(
    [duel?.left.id, duel?.right.id, duel?.gap, duel?.kind],
    ['mira', 'leo', 100, 'ahead'],
  )
  assert.equal(duelOf(rows.slice(0, 2), 'final', 'leo'), null)
  assert.equal(mineOf(rows, 'leo')?.id, 'leo')
  assert.deepEqual(
    playersOf(rows).map(({ id }) => id),
    ['leo', 'mira'],
  )
  assert.equal(rows[1] && nameOf(rows[1]), 'soir (soir#1)')
  assert.equal(rows[2] && nameOf(rows[2]), 'mira')
})

test('une égalité se dit, tranchée au winrate ou parfaite', () => {
  const won = { wins: 3, losses: 1 }
  const even = { wins: 2, losses: 2 }
  const rows = [
    racer('ines', { place: 1, ...won }),
    racer('noe', { place: 2, ...even }),
    racer('tom', { place: 2, ...even }),
  ]
  assert.deepEqual(
    tie(rows, ({ points }) => points).map(({ first, second, isPerfect }) => [
      first.id,
      second.id,
      isPerfect,
    ]),
    [
      ['ines', 'noe', false],
      ['noe', 'tom', true],
    ],
  )
})

test('les LP de chaque jour, même vides', () => {
  const curve = [read(4, 10), read(5, 40), read(7, 25)]
  const days = dailyLp(racer('leo', { curve }), at(4, 18), at(31, 23))
  assert.deepEqual(
    days.slice(0, 5).map(({ lp }) => lp),
    [0, 30, 0, -15, 0],
  )
  assert.equal(days.length, 28)
})

test('les records vont au bon joueur', () => {
  const rows = [
    racer('mira', {
      streak: 3,
      games: [game(4), game(5), game(6)],
      curve: [read(4, 10), read(5, 90)],
    }),
    racer('tom', {
      games: [
        ...Array.from({ length: 10 }, () => game(5, { win: false })),
        game(6, { startedAt: at(6, 2), kills: 1, deaths: 14, assists: 3 }),
      ],
    }),
  ]
  const found = records(rows, at(4, 18), at(31))
  assert.equal(found.fire?.player.id, 'mira')
  assert.deepEqual(found.fire?.count, 3)
  assert.equal(found.fire?.isOngoing, true)
  assert.equal(found.comeback?.player.id, 'mira')
  assert.equal(found.comeback?.lp, 80)
  assert.equal(found.noLife?.player.id, 'tom')
  assert.equal(found.stuck?.player.id, 'tom')
  assert.equal(feederOf(rows)?.game.deaths, 14)
  assert.deepEqual([found.night?.player.id, found.night?.count], ['tom', 1])
  assert.deepEqual(records([racer('leo')], at(4), at(31)), {})
})

test('les heures de jeu, du lundi au dimanche', () => {
  // Le 4 janvier 2027 est un lundi.
  const grid = hours([
    racer('leo', {
      games: [game(4), game(10, { startedAt: at(10, 1) })],
    }),
  ])
  assert.equal(grid[2]?.[0], 1)
  assert.equal(grid[3]?.[6], 1)
})

test('les champions les plus joués', () => {
  const games = [game(4), game(4, { championId: 2 }), game(5, { win: false })]
  assert.deepEqual(picks(games, 1), [{ championId: 1, games: 2, wins: 1 }])
})

test('le face-à-face compte les stats gagnées, sans le nombre de parties', () => {
  const mira = racer('mira', { gain: 40, games: [game(4), game(5)] })
  const leo = racer('leo', {
    gain: 10,
    games: [game(4, { deaths: 5 }), game(5, { win: false }), game(6)],
  })
  const { rows, score } = compare(mira, leo)
  assert.equal(rows.find(({ key }) => key === 'games')?.better, null)
  assert.equal(rows.find(({ key }) => key === 'deaths')?.better, 0)
  assert.equal(rows.find(({ key }) => key === 'kills')?.better, null)
  assert.equal(score[1], 0)
  assert.ok(score[0] >= 4)
})

test('deux chiffres affichés pareil : personne ne gagne la ligne', () => {
  const mira = racer('mira', { games: [game(4, { cs: 210 })], wins: 1 })
  const leo = racer('leo', { games: [game(4, { cs: 211 })], wins: 1 })
  const { rows } = compare(mira, leo)
  assert.equal(rows.find(({ key }) => key === 'cs')?.better, null)
})

test('les parties l’un contre l’autre, jamais dans la même équipe', () => {
  const shared = { matchId: 'A', championId: 5 }
  const mira = racer('mira', {
    games: [game(4, shared), game(5, { matchId: 'B' })],
  })
  const leo = racer('leo', {
    games: [
      game(4, { matchId: 'A', teamId: 200, win: false }),
      game(5, { matchId: 'B' }),
    ],
  })
  const [only, ...others] = meetings(mira, leo)
  assert.equal(only?.[0].championId, 5)
  assert.equal(only?.[1].win, false)
  assert.equal(others.length, 0)
})

test('chaque division vaut 100 points, et le Maître n’en a plus', () => {
  assert.equal(pointsOf(read(4, 64, 'I')), 1564)
  assert.deepEqual(rankAt(1500), { tier: 'GOLD', division: 'I' })
  assert.deepEqual(rankAt(2950), { tier: 'MASTER', division: null })
  assert.equal(
    pointsOf({ tier: 'CHALLENGER', division: 'I', leaguePoints: 900 }),
    3700,
  )
})

test('le cadre de la courbe reste serré, avec deux à quatre lignes', () => {
  for (const [low, high] of [
    [1287, 1635],
    [0, 40],
    [1200, 1200],
    [720, 1980],
    [100, 3900],
  ] as const) {
    const { min, max, lines } = scaleOf([low, high])
    assert.ok(min <= low && max >= high)
    assert.ok(max - min <= Math.max(200, (high - low) * 1.2))
    assert.ok(lines.length >= 1 && lines.length <= 4, `${low}-${high}`)
    assert.ok(lines.every((line) => line >= min && line <= max))
  }
})

test('la courbe espace ses points, le premier et le dernier compris', () => {
  const day = 86_400_000
  const point = (at: number) => ({ ...read(1, 10), at })
  const curve = [0, 0.1, 0.5, 1.5, 1.6, 2.4, 2.7].map((one) => point(one * day))
  assert.deepEqual(
    smooth(curve, day).map(({ at }) => at / day),
    [0, 1.6, 2.7],
  )
})

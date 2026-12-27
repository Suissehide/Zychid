import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { Played, Racer, Team } from './api'
import {
  averageRank,
  balance,
  compareTeams,
  fullRank,
  gapOf,
  shareOf,
  squadsOf,
  teamCurve,
  teamDuel,
  teamRecords,
} from './teams.ts'

const team = (id: string, over: Partial<Team> = {}): Team => ({
  id,
  name: id,
  emblem: 'bolt',
  order: 0,
  place: 1,
  move: 0,
  total: 0,
  points: null,
  counted: [],
  wins: 0,
  losses: 0,
  average: null,
  gone: [],
  ...over,
})
const games = (...wins: boolean[]): Played[] =>
  wins.map((win, index) => ({
    matchId: String(index),
    win,
    duration: 1800,
    startedAt: index,
    endedAt: index + 1,
    lp: null,
  }))
const racer = (
  userId: string,
  teamId: string,
  gain: number | null,
  over: Partial<Racer> = {},
): Racer => ({
  id: `c-${userId}`,
  userId,
  teamId,
  displayName: userId,
  avatarUrl: null,
  alias: null,
  account: null,
  place: 1,
  move: 0,
  rank: null,
  points: null,
  start: null,
  best: null,
  gain,
  wins: 0,
  losses: 0,
  streak: 0,
  isFull: false,
  average: null,
  champion: null,
  unit: null,
  live: null,
  games: [],
  curve: [],
  ...over,
})
const rows = [
  racer('mira', 'tilt', 412),
  racer('leo', 'stuck', 355),
  racer('noe', 'rang5', 240),
  racer('ines', 'rang5', 185),
  racer('jade', 'stuck', 90),
  racer('eliott', 'tilt', null),
]
const teams = [
  team('stuck', { total: 445 }),
  team('rang5', { total: 425, place: 2 }),
  team('tilt', { total: 412, place: 3 }),
]

test('le duel oppose mon équipe à celle à rattraper', () => {
  const duel = teamDuel(teams, 'progress', 'rang5')
  assert.deepEqual(
    [duel?.left.id, duel?.right.id, duel?.gap, duel?.kind],
    ['stuck', 'rang5', 20, 'behind'],
  )
  assert.equal(teamDuel(teams, 'progress', 'stuck')?.kind, 'ahead')
})

test('la moyenne des rangs s’écrit comme un rang', () => {
  const gold = { tier: 'GOLD', division: 'IV', leaguePoints: 10 }
  const silver = { tier: 'SILVER', division: 'I', leaguePoints: 40 }
  assert.equal(averageRank([gold, silver, null]), 1175)
  assert.equal(averageRank([null]), null)
  assert.deepEqual(fullRank(1175), {
    tier: 'SILVER',
    division: 'I',
    leaguePoints: 75,
  })
  assert.deepEqual(gapOf([3, 2, 3]), { most: 3, least: 2 })
  assert.equal(gapOf([2, 2]), undefined)
})

test('équilibrer mélange les forts et les faibles, et bouge peu de monde', () => {
  const player = (userId: string, teamId: string | null, points: number) => ({
    userId,
    teamId,
    points,
  })
  const placed = balance(
    [
      player('mira', 'a', 1152),
      player('leo', 'a', 1125),
      player('tom', 'b', 710),
      player('jade', null, 665),
    ],
    [team('a'), team('b')],
  )
  const inTeam = (id: string) =>
    [...placed].filter(([, value]) => value === id).map(([name]) => name)
  assert.deepEqual(inTeam('b').sort(), ['leo', 'tom'])
  assert.deepEqual(inTeam('a').sort(), ['jade', 'mira'])
})

test('la courbe d’une équipe additionne les LP ou fait la moyenne', () => {
  const read = (at: number, leaguePoints: number) => ({
    at,
    tier: 'GOLD',
    division: 'IV',
    leaguePoints,
  })
  const members = [
    racer('leo', 'stuck', 30, { curve: [read(1, 10), read(3, 40)] }),
    racer('jade', 'stuck', -20, { curve: [read(2, 50), read(4, 30)] }),
  ]
  assert.deepEqual(teamCurve({ members, counted: [] }, 'progress'), [
    { at: 1, points: 0 },
    { at: 2, points: 0 },
    { at: 3, points: 30 },
    { at: 4, points: 10 },
  ])
  assert.deepEqual(
    teamCurve({ members, counted: ['leo', 'jade'] }, 'final').at(-1),
    { at: 4, points: 1235 },
  )
})

test('le carry, le boulet et les plus réguliers', () => {
  const { carry, dead, steady } = teamRecords(squadsOf(teams, rows))
  assert.deepEqual([carry?.player.userId, carry?.share], ['mira', 1])
  assert.equal(dead?.player.userId, 'eliott')
  assert.deepEqual([steady?.squad.id, steady?.gap], ['rang5', 55])
  assert.equal(shareOf(racer('jade', 'x', -60), [racer('leo', 'x', 355)]), 0)
})

test('face-à-face : les LP par joueur seulement si les tailles diffèrent', () => {
  const played = [
    racer('leo', 'stuck', 60, { games: games(true, true, false) }),
    racer('noe', 'rang5', 20, { games: games(true) }),
    racer('ines', 'rang5', 20, { games: games(false) }),
  ]
  const [a, b] = squadsOf(
    [team('stuck', { total: 60 }), team('rang5', { total: 40 })],
    played,
  )
  assert.ok(a && b)
  const keys = (rowsOf: { key: string }[]) => rowsOf.map(({ key }) => key)
  const { rows: uneven } = compareTeams(a, b, { isTft: false })
  assert.deepEqual(keys(uneven), [
    'total',
    'each',
    'lp',
    'winrate',
    'games',
    'streak',
  ])
  const { rows: even } = compareTeams(
    a,
    { ...b, members: a.members },
    {
      isTft: true,
    },
  )
  assert.ok(!keys(even).includes('each'))
  assert.ok(keys(even).includes('average'))
})

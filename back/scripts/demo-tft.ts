import type { TftSet } from '@zychid/riot/tft'

import type { PrismaClient } from '../src/main/infra/orm/prisma'
import {
  createDraw,
  DAY,
  MINUTE,
  momentOf,
  rankOf,
  resultsOf,
  type Span,
} from './demo-tools'

/** LP pris ou perdus, de la 1re à la 8e place. */
const LP = [41, 34, 22, 12, -14, -22, -32, -42]
const SET = 19
const TOP = 4

interface Season {
  /** Points au départ ; vide tant que le joueur n'est pas classé. */
  start: number | null
  gain: number
  tops: number
  played: number
  average: number
  /** Top 4 ou bas de tableau d'affilée à la fin. */
  streak: number
  hour: number
}

const season = (
  start: number | null,
  gain: number,
  [tops, played, average, streak]: [number, number, number, number],
  hour: number,
): Season => ({ start, gain, tops, played, average, streak, hour })

const CURRENT: Record<string, Season> = {
  Nyxelle: season(1325, 310, [29, 48, 3.9, 4], 20),
  'Zelkyn Nexus': season(1287, 285, [28, 52, 4.4, 1], 19),
  Torvak: season(1280, 260, [21, 39, 4.3, -1], 21),
  Kaelvyr: season(1120, 95, [29, 60, 4.6, 1], 14),
  Soraline: season(990, 170, [17, 33, 4.4, 2], 23),
  Pikalune: season(865, 40, [19, 44, 4.8, -3], 17),
  Oxalys: season(650, 120, [10, 18, 4.1, 1], 13),
  Brumeval: season(null, 0, [1, 3, 4.7, 1], 18),
  Tanukiro: season(2720, 260, [34, 58, 4.0, 2], 22),
  Drakhen: season(2350, 180, [25, 45, 4.2, -2], 20),
}
/** Un nouveau set sort au milieu : tout le monde perd un palier et demi. */
const PAST: Record<string, Season> = {
  'Zelkyn Nexus': season(1010, 380, [24, 41, 4.1, 2], 19),
  Kaelvyr: season(1080, 260, [22, 40, 4.3, -1], 20),
  Soraline: season(900, 210, [18, 36, 4.5, 1], 21),
}
const DROP = 600

/** Des places qui respectent les top 4, la série et la moyenne voulues. */
function placesOf(one: Season, draw: () => number) {
  const { tops, played, streak, average } = one
  const wins = resultsOf({ wins: tops, losses: played - tops, streak }, draw)
  const places = wins.map(
    (isTop) => 1 + Math.floor(draw() * TOP) + (isTop ? 0 : TOP),
  )
  let missing =
    Math.round(average * played) - places.reduce((sum, one) => sum + one, 0)
  // Chaque place glisse d'un cran, sans changer de moitié de tableau.
  for (let tries = 0; missing !== 0 && tries < 5000; tries += 1) {
    const index = Math.floor(draw() * played)
    const place = places[index] ?? 1
    const next = place + Math.sign(missing)
    if (next >= 1 && next <= 8 && next <= TOP === place <= TOP) {
      places[index] = next
      missing -= Math.sign(missing)
    }
  }
  return places
}

function gamesOf(
  one: Season,
  offset: number,
  { traits, units }: TftSet,
  span: Span,
  resetAt = Number.POSITIVE_INFINITY,
) {
  const draw = createDraw(one.tops * 104_729 + offset * 7919 + 1)
  const places = placesOf(one, draw)
  const raw = places.reduce((sum, place) => sum + (LP[place - 1] ?? 0), 0)
  const more = (one.gain - raw) / places.length
  const pick = <T>(pieces: T[], index: number) =>
    pieces[index % pieces.length] as T
  let points = one.start ?? 0
  return places.map((placement, index) => {
    points += (LP[placement - 1] ?? 0) + more
    const { minutes, endedAt } = momentOf(
      one.hour,
      index,
      places.length,
      span,
      draw,
    )
    const isNew = endedAt >= resetAt
    const isOld = Number.isFinite(resetAt) && !isNew
    // Une composition préférée, parfois une autre.
    const comp = offset * 3 + (draw() < 0.55 ? 0 : 1 + Math.floor(draw() * 2))
    return {
      points:
        one.start === null ? null : Math.round(points) - (isNew ? DROP : 0),
      matchId: `DEMO_TFT_${offset}_${span.from}_${index}`,
      placement,
      remake: false,
      level: placement <= 2 ? 9 : 8,
      set: isOld ? SET - 1 : SET,
      duration: (minutes + (placement <= TOP ? 4 : -2)) * 60,
      traits: [
        { id: pick(traits, comp).id, units: 5 + (index % 4), style: 3 },
        { id: pick(traits, comp + 7).id, units: 2, style: 1 },
      ],
      units: [0, 1, 2, 3, 4, 5].map((slot) => ({
        id: pick(units, comp * 5 + slot).id,
        stars: slot < 2 ? 3 - (index % 2) : 1 + ((index + slot) % 2),
        items: Math.max(0, 3 - slot),
      })),
      startedAt: new Date(endedAt - minutes * MINUTE),
      endedAt: new Date(endedAt),
    }
  })
}

/** Quelques parties à la même table, à deux places différentes. */
function share(
  mine: ReturnType<typeof gamesOf>,
  theirs: ReturnType<typeof gamesOf>,
  count: number,
) {
  const step = Math.floor(theirs.length / count)
  for (let turn = 1; turn <= count; turn += 1) {
    const game = theirs[turn * step - 1]
    const near =
      game &&
      mine.reduce((best, one) =>
        Math.abs(one.endedAt.getTime() - game.endedAt.getTime()) <
        Math.abs(best.endedAt.getTime() - game.endedAt.getTime())
          ? one
          : best,
      )
    if (near && near.placement !== game.placement) {
      const { matchId, startedAt, endedAt } = game
      Object.assign(near, { matchId, startedAt, endedAt })
    }
  }
}

/** Les parties et les rangs TFT des joueurs de démonstration. */
export async function addTftGames(
  prisma: PrismaClient,
  accountOf: (name: string) => string,
  set: TftSet,
  { current, past }: { current: Span; past: Span },
) {
  // Un trait propre à une unité ne fait pas une composition.
  const shared = {
    ...set,
    traits: set.traits.filter(({ id }) => !id.includes('Unique')),
  }
  for (const [all, span, resetAt] of [
    [PAST, past, (past.from + past.to) / 2],
    [CURRENT, current, undefined],
  ] as const) {
    const played = Object.entries(all).map(([name, one], index) => ({
      name,
      start: one.start,
      games: gamesOf(one, index, shared, span, resetAt),
    }))
    const gamesBy = (name: string) =>
      played.find((one) => one.name === name)?.games ?? []
    if (all === CURRENT) {
      share(gamesBy('Zelkyn Nexus'), gamesBy('Nyxelle'), 3)
    }
    for (const { name, start, games } of played) {
      const accountId = accountOf(name)
      const reading = (at: number, points: number | null) => ({
        accountId,
        game: 'tft' as const,
        at: new Date(at),
        ...(points === null
          ? { tier: null, division: null, leaguePoints: null }
          : rankOf(points)),
      })
      await prisma.tftGame.createMany({
        data: games.map(({ points: _, ...game }) => ({ accountId, ...game })),
      })
      await prisma.rankReading.createMany({
        data: [
          reading(span.from - DAY, start),
          ...games.map(({ endedAt, points }) =>
            reading(endedAt.getTime() + 3 * MINUTE, points),
          ),
          reading(span.to + 10 * MINUTE, games.at(-1)?.points ?? null),
        ],
      })
    }
  }
}

import type { Champion } from '@zychid/riot/champions'
import { isPlayedIn } from '@zychid/riot/roles'

import type { Prisma, Run, User } from '../src/generated/client'
import { capturedBy } from '../src/main/domain/discord/run-messages'
import {
  aliveIn,
  applyGame,
  applyMove,
  type CaptureOn,
  current,
  DEFAULTS,
  type Rng,
  type Roulette,
  type RunEvent,
  type RunState,
  type Settings,
  startRun,
} from '../src/main/domain/nuzlol/engine'
import { DEMO_WEBHOOK } from '../src/main/infra/discord/demo'
import type { PrismaClient } from '../src/main/infra/orm/prisma'
import { createDraw, DAY, HOUR, MINUTE } from './demo-tools'

const SOLO = 420
const FLEX = 440
const DRAFT = 400
const MAX_SEEDS = 200_000
const json = (value: unknown) => value as Prisma.InputJsonValue

interface Plan {
  name: string
  player: string
  group?: string
  isPublic?: boolean
  queues?: number[]
  captureOn?: CaptureOn
  /** Modes et réglages, quand ils changent. */
  settings?: Partial<Settings>
  /** Un des deux runs du Soul Link de la démonstration. */
  isSoul?: boolean
  /** Premier tirage essayé, pour que deux plans identiques aient d'autres champions. */
  seed?: number
  readFailed?: boolean
  /** Heures depuis la dernière partie. */
  last: number
  /** Chance de gagner chaque partie. */
  luck: number
  games: number
  /** Dernières parties dont les roulettes gagnées attendent d'être lancées. */
  waiting?: number
  /** L'état à atteindre : on rejoue des runs entiers jusqu'à en trouver un. */
  until: (state: RunState, games: Played[]) => boolean
}

interface Played {
  championId: number
  win: boolean
  remake: boolean
  kills: number
  deaths: number
  assists: number
  cs: number
  minutes: number
  killedBy: number[]
  team: number[]
  number: number | null
  events: RunEvent[]
  roulette: Roulette | null
}

const isOver = ({ team }: RunState) => team.length === 0
const count = (state: RunState) => state.team.length + state.storage.length
const hasLeft = ({ fallen }: RunState) =>
  fallen.some(({ cause }) => cause === 'left')

/** Entre deux parties : lance les roulettes gagnées et remplit l'équipe. */
function settle(state: RunState, canSpin: boolean): RunState {
  const [championId] = canSpin ? state.pending : []
  const [stored] = state.storage
  const next =
    championId === undefined
      ? state.team.length > 0 && state.team.length < 5 && stored
        ? applyMove(state, {
            type: 'swap',
            a: stored.championId,
            b: null,
            at: 0,
          })
        : null
      : applyMove(state, { type: 'claim', championId, at: 0 })
  return next ? settle(next, canSpin) : state
}

/** Les chiffres d'une partie, meilleurs en cas de victoire. */
function scoreOf(win: boolean, below: (limit: number) => number) {
  const [kills, deaths, assists] = win
    ? [below(14), below(6), below(19)]
    : [below(6), 3 + below(8), below(10)]
  const minutes = 22 + below(19)
  return { kills, deaths, assists, minutes, cs: minutes * (4 + below(4)) }
}
const REMAKE = { kills: 0, deaths: 0, assists: 0, minutes: 4, cs: 0 }

/** Souvent le même champion, parfois celui qui va partir, rarement un hors liste. */
function choose({ team }: RunState, last: number | undefined, draw: Rng) {
  const ready = team
    .filter(({ rest }) => rest === 0)
    .sort((a, b) => a.loyalty - b.loyalty)
  const mood = draw()
  if (mood < 0.03) {
    return null
  }
  const one =
    (mood < 0.55 && ready.find(({ championId }) => championId === last)) ||
    (mood < 0.75 ? ready[0] : ready[Math.floor(draw() * ready.length)])
  return one?.championId ?? null
}

/** Un run joué en entier avec les vraies règles du site. */
function simulate(plan: Plan, champions: number[], seed: number) {
  const settings = { ...DEFAULTS, ...plan.settings }
  const { role } = settings
  const inRole = (id: number) => role === null || isPlayedIn(id, role)
  const { captureOn = 'kills', waiting = 1 } = plan
  const draw = createDraw(seed * 7919 + 1)
  const below = (limit: number) => Math.floor(draw() * limit)
  const some = () => champions[below(champions.length)] ?? 1
  let state = startRun(champions.filter(inRole), draw, settings)
  const starters = aliveIn(state)
  const games: Played[] = []
  while (state.games < plan.games && !isOver(state)) {
    state = settle(state, state.games <= plan.games - waiting)
    const championId = choose(state, games.at(-1)?.championId, draw) ?? some()
    const enemies = Array.from({ length: 5 }, some)
    const hits = (total: number) =>
      Array.from({ length: total }, () => enemies[below(5)] ?? 1)
    const win = draw() < plan.luck
    const remake = draw() < 0.03
    const score = remake ? REMAKE : scoreOf(win, below)
    const team = state.team.map((member) => member.championId)
    const { state: next, ...result } = applyGame(
      state,
      {
        championId,
        win,
        remake,
        startedAt: 1,
        kills: hits(score.kills).filter(inRole),
        assists: hits(score.assists).filter(inRole),
      },
      captureOn,
      draw,
    )
    state = next
    games.push({
      ...score,
      ...result,
      championId,
      win,
      remake,
      killedBy: hits(score.deaths),
      team,
      number: remake ? null : state.games,
    })
  }
  return { state, starters, games }
}

export function find(plan: Plan, champions: number[]) {
  for (let seed = plan.seed ?? 1; seed <= MAX_SEEDS; seed += 1) {
    const run = simulate(plan, champions, seed)
    if (run.state.games === plan.games && plan.until(run.state, run.games)) {
      return run
    }
  }
  throw new Error(`Aucun run trouvé pour « ${plan.name} »`)
}

/** Les runs du premier joueur couvrent tous les états, ceux des autres remplissent les groupes. */
export const PLANS: Plan[] = [
  {
    // Un champion sur le départ, un au repos, des morts, un départ et un remake.
    name: 'Objectif cent',
    player: 'Zelkyn',
    group: 'Les copains',
    last: 0.1,
    luck: 0.8,
    games: 16,
    until: (state, games) =>
      state.wins >= 12 &&
      count(state) === 4 &&
      state.captures >= 2 &&
      state.pending.length === 0 &&
      hasLeft(state) &&
      state.team.some(({ loyalty, rest }) => loyalty <= 2 && rest === 0) &&
      state.team.some(({ rest }) => rest > 0) &&
      games.some(({ remake }) => remake) &&
      games.at(-1)?.win === true,
  },
  {
    // Deux roulettes à lancer, une équipe pleine et une réserve.
    name: 'Sans filet',
    player: 'Zelkyn',
    isPublic: false,
    captureOn: 'assists',
    queues: [SOLO, FLEX],
    last: 20,
    luck: 0.9,
    games: 18,
    waiting: 4,
    until: (state, games) =>
      state.team.length === 5 &&
      state.storage.length >= 3 &&
      state.pending.length === 2 &&
      (games.at(-1)?.roulette?.candidates.length ?? 0) >= 4,
  },
  {
    name: 'Dernier souffle',
    player: 'Zelkyn',
    group: 'La Faille du jeudi',
    queues: [FLEX, DRAFT],
    readFailed: true,
    last: 49,
    luck: 0.6,
    games: 15,
    until: (state) => count(state) === 1 && state.pending.length === 0,
  },
  {
    // Le tirage vient d'avoir lieu, aucune partie.
    name: 'Nouveau départ',
    player: 'Zelkyn',
    last: 0.4,
    luck: 1,
    games: 0,
    until: () => true,
  },
  {
    name: 'Le grand run',
    player: 'Zelkyn',
    last: 40 * 24,
    luck: 0.74,
    games: 47,
    until: (state) =>
      isOver(state) &&
      state.wins >= 30 &&
      state.captures >= 9 &&
      hasLeft(state),
  },
  {
    name: 'Encore une et j’arrête',
    player: 'Zelkyn',
    group: 'Les copains',
    last: 17 * 24,
    luck: 0.62,
    games: 19,
    until: (state) => isOver(state) && state.captures >= 2,
  },
  {
    // La pire partie possible : cinq défaites de suite.
    name: 'Trop vite',
    player: 'Zelkyn',
    last: 65 * 24,
    luck: 0.3,
    games: 5,
    until: (state) => isOver(state) && state.wins === 0,
  },
  {
    name: 'Celui dont on ne parle pas',
    player: 'Zelkyn',
    isPublic: false,
    last: 90 * 24,
    luck: 0.5,
    games: 11,
    until: isOver,
  },
  {
    // En tête du groupe, avec une réserve.
    name: 'Zen',
    player: 'Nyxelle',
    group: 'Les copains',
    last: 0.2,
    luck: 0.88,
    games: 24,
    until: (state) =>
      state.wins >= 19 && state.team.length === 5 && state.storage.length > 0,
  },
  {
    name: 'Full tank',
    player: 'Torvak',
    group: 'Les copains',
    last: 3,
    luck: 0.75,
    games: 18,
    until: (state) => count(state) === 3 && state.captures >= 4,
  },
  {
    name: 'Une dernière',
    player: 'Soraline',
    group: 'Les copains',
    last: 30,
    luck: 0.6,
    games: 17,
    until: (state) => isOver(state) && state.captures >= 3,
  },
  {
    // Privé : visible des membres du groupe seulement.
    name: 'Midlane ou rien',
    player: 'Kaelvyr',
    group: 'Les copains',
    isPublic: false,
    last: 26,
    luck: 0.7,
    games: 12,
    until: (state) => count(state) === 2 && state.captures > 0,
  },
  {
    name: 'Oups',
    player: 'Pikalune',
    group: 'Les copains',
    last: 28,
    luck: 0.35,
    games: 8,
    until: (state) => isOver(state) && state.wins === 3,
  },
  {
    name: 'Tranquille',
    player: 'Oxalys',
    group: 'Les copains',
    last: 5,
    luck: 0.8,
    games: 3,
    until: (state) => count(state) >= 5,
  },
  {
    name: 'Premier sang',
    player: 'Tanukiro',
    group: 'La Faille du jeudi',
    last: 1,
    luck: 0.8,
    games: 21,
    until: (state) => count(state) >= 5 && state.captures >= 4,
  },
  {
    name: 'Jungle ou FF',
    player: 'JungleDiff42',
    group: 'La Faille du jeudi',
    settings: { role: 'JUNGLE', isHardcore: true, loyalty: 8 },
    last: 12,
    luck: 0.6,
    games: 9,
    until: (state) => count(state) === 1,
  },
  ...['Nyxelle', 'Pikalune'].map((player, index) => ({
    // Deux runs liés, tout juste commencés.
    name: ['Liés pour le pire', 'À la vie à la mort'][index] ?? '',
    player,
    group: 'Les copains',
    isSoul: true,
    seed: index + 1,
    last: 0.3,
    luck: 1,
    games: 0,
    until: () => true,
  })),
]

async function linkSouls(prisma: PrismaClient, [a, b]: Run[]) {
  if (a && b) {
    await prisma.soulLink.create({
      data: {
        runs: { connect: [{ id: a.id }, { id: b.id }] },
        pairs: a.starters.map((id, index) => ({
          [a.id]: id,
          [b.id]: b.starters[index] as number,
        })),
      },
    })
  }
}

export async function addRuns(
  prisma: PrismaClient,
  userOf: (name: string) => User,
  groups: Record<string, string>,
  champions: Champion[],
) {
  const now = Date.now()
  const ids = champions.map(({ id }) => id)
  // Un seul run relié à un salon Discord ; les autres montrent comment faire.
  let isLinked = false
  const made: Run[] = []
  for (const [index, plan] of PLANS.entries()) {
    const { state, starters, games } = find(plan, ids)
    // Trois parties par soirée environ, la dernière en premier.
    const endOf = (back: number) =>
      now -
      plan.last * HOUR -
      back * 1.3 * HOUR -
      Math.floor(back / 3) * 16 * HOUR
    const first = endOf(Math.max(0, games.length - 1))
    const hasChannel: boolean =
      !isLinked && plan.player === 'Zelkyn' && state.games > 0 && !isOver(state)
    isLinked ||= hasChannel
    const run = await prisma.run.create({
      data: {
        name: plan.name,
        userId: userOf(plan.player).id,
        groupId: plan.group && groups[plan.group],
        isPublic: plan.isPublic ?? true,
        queues: plan.queues ?? [SOLO],
        captureOn: plan.captureOn ?? 'kills',
        starters,
        state: json(state),
        startedAt: new Date(first - (games.length ? 2 * HOUR : 0)),
        endedAt: isOver(state) ? new Date(endOf(0)) : null,
        readAt: new Date(now - (plan.readFailed ? DAY : 2 * MINUTE)),
        triedAt: new Date(now - 2 * MINUTE),
        readFailed: plan.readFailed ?? false,
        games: {
          create: games.map(({ minutes, events, roulette, ...game }, at) => ({
            ...game,
            matchId: `DEMO_${index}_${at}`,
            duration: minutes * 60,
            endedAt: new Date(endOf(games.length - 1 - at)),
            events: json(events),
            roulette: roulette ? json(roulette) : undefined,
          })),
        },
        discord: hasChannel
          ? {
              create: {
                webhook: `${DEMO_WEBHOOK}nuzlocke`,
                name: 'nuzlocke',
                origin: 'https://nuzlol.localhost',
                timeZone: 'Europe/Paris',
                linkedById: userOf(plan.player).id,
                linkedAt: new Date(now - 6 * DAY),
                events: ['death', 'over'],
                lastGame: state.games,
                captured: capturedBy(starters, current(state)),
              },
            }
          : undefined,
      },
    })
    made.push(run)
  }
  await linkSouls(
    prisma,
    made.filter((_, index) => PLANS[index]?.isSoul),
  )
}

import type { Role } from '@zychid/riot/match'

/** Places dans l'équipe ; les champions en plus vont au stockage. */
export const TEAM = 5
export const LOCK_GAMES = 2
/** Vivants perdus en hardcore sur une défaite hors équipe, au lieu d'un. */
const HARDCORE_VICTIMS = 2
/** Une partie sur trois, en moyenne, cache une roulette. */
const ROULETTE_ODDS = 1 / 3

/** Nombre dans [0, 1[. */
export type Rng = () => number
export type CaptureOn = 'kills' | 'assists'

export interface Member {
  championId: number
  loyalty: number
  energy: number
  /** Parties de repos restantes ; au-dessus de 0, le champion est verrouillé. */
  rest: number
}

export interface Fallen {
  championId: number
  /** Mort au combat, parti, ou emporté par son lien en Soul Link. */
  cause: 'died' | 'left' | 'linked'
  game: number
}

/** Les choix du joueur à la création, fixés pour tout le run. */
export interface Settings {
  starters: number
  loyalty: number
  energy: number
  isHardcore: boolean
  /** Mono-rôle : départ et roulettes n'y donnent que des champions de ce rôle. */
  role: Role | null
  /** Parti du tirage commun de son groupe. */
  isShared: boolean
}

export const DEFAULTS: Settings = {
  starters: 5,
  loyalty: 10,
  energy: 5,
  isHardcore: false,
  role: null,
  isShared: false,
}

/** Ce qui arrive entre deux parties, daté en millisecondes. */
export type Move =
  | { type: 'swap'; a: number; b: number | null; at: number }
  | { type: 'claim'; championId: number; at: number }
  /** Son champion lié est tombé chez le partenaire. */
  | { type: 'lose'; championId: number; at: number }

export interface RunState {
  /** Absent des runs commencés avant les réglages. */
  settings?: Settings
  team: Member[]
  /** Au-delà de cinq champions ; les jauges y sont en pause. */
  storage: Member[]
  fallen: Fallen[]
  games: number
  wins: number
  captures: number
  /** Une roulette est cachée dans la prochaine partie : le joueur ne doit pas le savoir. */
  roulette: boolean
  /** Champions gagnés dont la roulette n'a pas encore tourné. */
  pending: number[]
  /** Pas encore acquis : une partie commencée avant peut encore arriver. */
  moves: Move[]
}

export interface Roulette {
  candidates: { championId: number; kills: number }[]
  winner: number | null
}

export interface Game {
  championId: number
  win: boolean
  remake: boolean
  startedAt: number
  /** Champions adverses tués par le joueur, une fois par kill. */
  kills: number[]
  /** Champions adverses que le joueur a aidé à tuer. */
  assists: number[]
}

export type RunEvent =
  | { type: 'died' | 'left' | 'linked' | 'locked'; championId: number }
  | { type: 'over' }

export const settingsOf = ({ settings }: Pick<RunState, 'settings'>) =>
  settings ?? DEFAULTS

const recruit = (
  championId: number,
  { loyalty, energy }: Settings,
): Member => ({ championId, loyalty, energy, rest: 0 })

/** Tous les vivants, équipe puis stockage. */
export const aliveIn = ({ team, storage }: RunState) =>
  [...team, ...storage].map((m) => m.championId)

const pick = <T>(items: T[], rng: Rng): T | undefined =>
  items[Math.floor(rng() * items.length)]

/** Les champions dans un ordre au hasard. */
export function shuffle(championIds: number[], rng: Rng, count?: number) {
  const pool = [...new Set(championIds)]
  const length = Math.min(pool.length, count ?? pool.length)
  return Array.from({ length }, () =>
    pool.splice(Math.floor(rng() * pool.length), 1),
  ).flat()
}

/** Part avec les premiers champions d'un tirage déjà fait. */
export function startWith(
  drawn: number[],
  rng: Rng,
  settings = DEFAULTS,
): RunState {
  const { starters } = settings
  if (drawn.length < starters) {
    throw new Error(`Il faut au moins ${starters} champions pour un départ`)
  }
  const members = drawn.slice(0, starters).map((id) => recruit(id, settings))
  return {
    settings,
    team: members.slice(0, TEAM),
    storage: members.slice(TEAM),
    fallen: [],
    games: 0,
    wins: 0,
    captures: 0,
    roulette: rng() < ROULETTE_ODDS,
    pending: [],
    moves: [],
  }
}

export const startRun = (
  championIds: number[],
  rng: Rng,
  settings = DEFAULTS,
) => startWith(shuffle(championIds, rng, settings.starters), rng, settings)

function loseLinked(state: RunState, championId: number): RunState | null {
  const stays = (m: Member) => m.championId !== championId
  const team = state.team.filter(stays)
  const storage = state.storage.filter(stays)
  if (aliveIn(state).length === team.length + storage.length) {
    return null
  }
  const fallen = { championId, cause: 'linked' as const, game: state.games }
  return regroup({
    ...state,
    team,
    storage,
    fallen: [...state.fallen, fallen],
  })
}

/** L'état après le geste, ou rien s'il est impossible. */
export function applyMove(state: RunState, move: Move): RunState | null {
  const { team, storage } = state
  if (move.type === 'claim') {
    if (!state.pending.includes(move.championId)) {
      return null
    }
    const zone = team.length < TEAM ? 'team' : 'storage'
    return {
      ...state,
      [zone]: [...state[zone], recruit(move.championId, settingsOf(state))],
      pending: state.pending.filter((id) => id !== move.championId),
      captures: state.captures + 1,
    }
  }

  if (move.type === 'lose') {
    return loseLinked(state, move.championId)
  }

  const all = [...team, ...storage]
  const a = all.find((m) => m.championId === move.a)
  if (!a) {
    return null
  }
  if (move.b !== null) {
    const b = all.find((m) => m.championId === move.b)
    const swapped = (m: Member) => (m === a ? b : m === b ? a : m) as Member
    return b
      ? { ...state, team: team.map(swapped), storage: storage.map(swapped) }
      : null
  }
  if (!team.includes(a)) {
    return team.length < TEAM
      ? {
          ...state,
          team: [...team, a],
          storage: storage.filter((m) => m !== a),
        }
      : null
  }
  return team.length > 1
    ? { ...state, team: team.filter((m) => m !== a), storage: [...storage, a] }
    : null
}

/** L'état à montrer. Un geste devenu impossible après une partie est ignoré. */
export const current = (state: RunState): RunState =>
  state.moves.reduce<RunState>((now, move) => applyMove(now, move) ?? now, {
    ...state,
    moves: [],
  })

function playedGauges(
  member: Member,
  isLastAlive: boolean,
  { loyalty }: Settings,
): Member {
  // Un champion verrouillé joué quand même garde ses jauges.
  if (member.rest > 0) {
    return member
  }
  if (isLastAlive) {
    return { ...member, loyalty }
  }
  const energy = member.energy - 1
  return { ...member, loyalty, energy, rest: energy === 0 ? LOCK_GAMES : 0 }
}

function benchedGauges(member: Member, { energy }: Settings): Member {
  const rest = Math.max(0, member.rest - 1)
  return {
    ...member,
    loyalty: member.loyalty - 1,
    rest,
    energy: rest > 0 ? member.energy : energy,
  }
}

/** Le champion joué, ou des vivants au hasard s'il n'avait pas le droit de jouer. */
const victimsOf = (
  alive: Member[],
  game: Game,
  isEligible: boolean,
  { isHardcore }: Settings,
  rng: Rng,
) =>
  isEligible
    ? alive.filter((m) => m.championId === game.championId)
    : shuffle(
        alive.map((m) => m.championId),
        rng,
        isHardcore ? HARDCORE_VICTIMS : 1,
      ).flatMap((id) => alive.filter((m) => m.championId === id))

const isLocked = (team: Member[], championId: number) =>
  team.some((m) => m.championId === championId && m.rest > 0)

function drawRoulette(
  { team, storage, fallen, pending }: RunState,
  game: Game,
  victims: number[],
  rng: Rng,
): Roulette {
  const known = new Set([
    ...[...team, ...storage, ...fallen].map((m) => m.championId),
    ...pending,
  ])
  const candidates = [...new Set(victims)]
    .filter((id) => !known.has(id))
    .map((championId) => ({
      championId,
      kills: game.kills.filter((id) => id === championId).length,
    }))
  return { candidates, winner: pick(candidates, rng)?.championId ?? null }
}

/** Une équipe ne reste jamais vide, ni bloquée, tant qu'il y a quelqu'un pour jouer. */
function regroup(state: RunState): RunState {
  const [stored] = state.storage
  const [won] = state.pending
  let next = state
  if (state.team.length === 0 && stored) {
    next = { ...state, team: [stored], storage: state.storage.slice(1) }
  } else if (state.team.length === 0 && won) {
    next = applyMove(state, { type: 'claim', championId: won, at: 0 }) ?? state
  }
  if (next.team.length + next.storage.length > 1) {
    return next
  }
  const team = next.team.map((m) =>
    m.rest > 0 ? { ...m, rest: 0, energy: settingsOf(state).energy } : m,
  )
  return { ...next, team }
}

/** L'état au début d'une partie : un geste fait pendant ne peut pas en changer l'issue. */
export const stateAt = (state: RunState, time: number) =>
  current({ ...state, moves: state.moves.filter((move) => move.at < time) })

/** À appeler une seule fois par partie, dans l'ordre de fin des parties. */
export function applyGame(
  before: RunState,
  game: Game,
  captureOn: CaptureOn,
  rng: Rng,
): { state: RunState; events: RunEvent[]; roulette: Roulette | null } {
  if (game.remake || before.team.length === 0) {
    return { state: before, events: [], roulette: null }
  }

  const state = stateAt(before, game.startedAt)
  if (state.team.length === 0) {
    return { state: before, events: [], roulette: null }
  }
  const settings = settingsOf(state)
  const games = state.games + 1
  const isLastAlive = state.team.length + state.storage.length === 1

  const played = state.team.find((m) => m.championId === game.championId)
  const isEligible = played?.rest === 0

  const gauged = state.team.map((member) =>
    member === played
      ? playedGauges(member, isLastAlive, settings)
      : benchedGauges(member, settings),
  )
  // En hardcore, le stockage ne met plus la loyauté à l'abri.
  const stored = settings.isHardcore
    ? state.storage.map((m) => ({ ...m, loyalty: m.loyalty - 1 }))
    : state.storage
  const left = [...gauged, ...stored].filter((m) => m.loyalty <= 0)
  const alive = [...gauged, ...stored].filter((m) => !left.includes(m))
  const died = game.win ? [] : victimsOf(alive, game, isEligible, settings, rng)

  const events: RunEvent[] = [
    ...left.map(({ championId }) => ({ type: 'left' as const, championId })),
    ...died.map(({ championId }) => ({ type: 'died' as const, championId })),
  ]
  const fallen = [
    ...state.fallen,
    ...events.flatMap((event) =>
      event.type === 'left' || event.type === 'died'
        ? { championId: event.championId, cause: event.type, game: games }
        : [],
    ),
  ]
  const isAlive = (m: Member) => alive.includes(m) && !died.includes(m)
  const team = gauged.filter(isAlive)
  const storage = stored.filter(isAlive)

  const hasWon = game.win && isEligible
  const roulette = state.roulette
    ? drawRoulette(
        { ...state, team, storage, fallen },
        game,
        hasWon ? game[captureOn] : [],
        rng,
      )
    : null

  const next = regroup({
    ...state,
    team,
    storage,
    fallen,
    games,
    wins: state.wins + (hasWon ? 1 : 0),
    roulette: rng() < ROULETTE_ODDS,
    pending: [...state.pending, ...(roulette?.winner ? [roulette.winner] : [])],
    moves: before.moves.filter((move) => move.at >= game.startedAt),
  })

  if (isEligible && isLocked(next.team, game.championId)) {
    events.push({ type: 'locked', championId: game.championId })
  }
  if (next.team.length === 0) {
    events.push({ type: 'over' })
  }

  return { state: next, events, roulette }
}

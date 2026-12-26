export const STARTERS = 5
export const MAX_LOYALTY = 10
export const MAX_ENERGY = 5
export const LOCK_GAMES = 2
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
  cause: 'died' | 'left'
  game: number
}

/** Ce que le joueur fait entre deux parties, daté en millisecondes. */
export type Move =
  | { type: 'swap'; a: number; b: number | null; at: number }
  | { type: 'claim'; championId: number; at: number }

export interface RunState {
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
  | { type: 'died' | 'left' | 'locked'; championId: number }
  | { type: 'over' }

const recruit = (championId: number): Member => ({
  championId,
  loyalty: MAX_LOYALTY,
  energy: MAX_ENERGY,
  rest: 0,
})

const pick = <T>(items: T[], rng: Rng): T | undefined =>
  items[Math.floor(rng() * items.length)]

export function startRun(championIds: number[], rng: Rng): RunState {
  const pool = [...new Set(championIds)]
  if (pool.length < STARTERS) {
    throw new Error(`Il faut au moins ${STARTERS} champions pour un départ`)
  }
  const team = Array.from({ length: STARTERS }, () =>
    pool.splice(Math.floor(rng() * pool.length), 1).map(recruit),
  ).flat()
  return {
    team,
    storage: [],
    fallen: [],
    games: 0,
    wins: 0,
    captures: 0,
    roulette: rng() < ROULETTE_ODDS,
    pending: [],
    moves: [],
  }
}

/** L'état après le geste, ou rien s'il est impossible. */
export function applyMove(state: RunState, move: Move): RunState | null {
  const { team, storage } = state
  if (move.type === 'claim') {
    if (!state.pending.includes(move.championId)) {
      return null
    }
    const zone = team.length < STARTERS ? 'team' : 'storage'
    return {
      ...state,
      [zone]: [...state[zone], recruit(move.championId)],
      pending: state.pending.filter((id) => id !== move.championId),
      captures: state.captures + 1,
    }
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
    return team.length < STARTERS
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

function playedGauges(member: Member, isLastAlive: boolean): Member {
  // Un champion verrouillé joué quand même garde ses jauges.
  if (member.rest > 0) {
    return member
  }
  const loyalty = MAX_LOYALTY
  if (isLastAlive) {
    return { ...member, loyalty }
  }
  const energy = member.energy - 1
  return { ...member, loyalty, energy, rest: energy === 0 ? LOCK_GAMES : 0 }
}

function benchedGauges(member: Member): Member {
  const rest = Math.max(0, member.rest - 1)
  return {
    ...member,
    loyalty: member.loyalty - 1,
    rest,
    energy: rest > 0 ? member.energy : MAX_ENERGY,
  }
}

/** Le champion joué, ou un vivant au hasard s'il n'avait pas le droit de jouer. */
const victimOf = (
  alive: Member[],
  game: Game,
  isEligible: boolean,
  rng: Rng,
) =>
  isEligible
    ? alive.filter((m) => m.championId === game.championId)
    : [pick(alive, rng)].filter((m) => m !== undefined)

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
    m.rest > 0 ? { ...m, rest: 0, energy: MAX_ENERGY } : m,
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
  const games = state.games + 1
  const isLastAlive = state.team.length + state.storage.length === 1

  const played = state.team.find((m) => m.championId === game.championId)
  const isEligible = played?.rest === 0

  const gauged = state.team.map((member) =>
    member === played
      ? playedGauges(member, isLastAlive)
      : benchedGauges(member),
  )
  const left = gauged.filter((m) => m.loyalty <= 0)
  const alive = [...gauged, ...state.storage].filter((m) => !left.includes(m))
  const died = game.win ? [] : victimOf(alive, game, isEligible, rng)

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
  const storage = state.storage.filter(isAlive)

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

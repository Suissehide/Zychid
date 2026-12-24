export const STARTERS = 5
export const MAX_LOYALTY = 10
export const MAX_ENERGY = 5
export const LOCK_GAMES = 2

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

export interface RunState {
  team: Member[]
  fallen: Fallen[]
  games: number
  wins: number
  captures: number
}

export interface Game {
  championId: number
  win: boolean
  remake: boolean
  /** Champions adverses tués par le joueur. */
  kills: number[]
  /** Champions adverses que le joueur a aidé à tuer. */
  assists: number[]
}

export type RunEvent =
  | { type: 'captured' | 'died' | 'left' | 'locked'; championId: number }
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
  return { team, fallen: [], games: 0, wins: 0, captures: 0 }
}

function playedGauges(member: Member, isLastAlive: boolean): Member {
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

function updateGauges(team: Member[], game: Game, isEligible: boolean) {
  return team.map((member) => {
    if (member.championId !== game.championId) {
      return benchedGauges(member)
    }
    return isEligible ? playedGauges(member, team.length === 1) : member
  })
}

/** À appeler une seule fois par partie, dans l'ordre de fin des parties. */
export function applyGame(
  state: RunState,
  game: Game,
  captureOn: CaptureOn,
  rng: Rng,
): { state: RunState; events: RunEvent[] } {
  if (game.remake || state.team.length === 0) {
    return { state, events: [] }
  }

  const events: RunEvent[] = []
  const fallen = [...state.fallen]
  const games = state.games + 1
  let { wins, captures } = state

  const played = state.team.find((m) => m.championId === game.championId)
  const isEligible = played?.rest === 0

  let team = updateGauges(state.team, game, isEligible)

  const remove = (championId: number, cause: Fallen['cause']) => {
    team = team.filter((m) => m.championId !== championId)
    fallen.push({ championId, cause, game: games })
    events.push({ type: cause, championId })
  }

  for (const member of team.filter((m) => m.loyalty <= 0)) {
    remove(member.championId, 'left')
  }

  if (!game.win) {
    const victim = isEligible ? game.championId : pick(team, rng)?.championId
    if (victim !== undefined) {
      remove(victim, 'died')
    }
  } else if (isEligible) {
    wins++
    const known = new Set([...team, ...fallen].map((m) => m.championId))
    const candidates = [...new Set(game[captureOn])].filter(
      (id) => !known.has(id),
    )
    const captured = pick(candidates, rng)
    if (captured !== undefined) {
      captures++
      team.push(recruit(captured))
      events.push({ type: 'captured', championId: captured })
    }
  }

  // Un run ne doit jamais rester bloqué sur un seul champion verrouillé.
  if (team.length === 1) {
    team = team.map((m) =>
      m.rest > 0 ? { ...m, rest: 0, energy: MAX_ENERGY } : m,
    )
  }

  const locked = team.find((m) => m.championId === game.championId)
  if (isEligible && locked && locked.rest > 0) {
    events.push({ type: 'locked', championId: game.championId })
  }
  if (team.length === 0) {
    events.push({ type: 'over' })
  }

  return { state: { team, fallen, games, wins, captures }, events }
}

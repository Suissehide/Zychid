import type { Game, Run } from './api'

const sum = (games: Game[], of: (game: Game) => number) =>
  games.reduce((total, game) => total + of(game), 0)

const kdaOf = (games: Game[]) =>
  sum(games, (g) => g.kills + g.assists) /
  Math.max(
    1,
    sum(games, (g) => g.deaths),
  )

const csOf = (games: Game[]) =>
  sum(games, (g) => g.cs) / Math.max(1, sum(games, (g) => g.duration) / 60)

const top = <T>(items: T[], of: (item: T) => number) =>
  items.reduce<T | undefined>(
    (best, item) => (best === undefined || of(item) > of(best) ? item : best),
    undefined,
  )

/** 0 avant 21 h, 1 jusqu'à 23 h, 2 ensuite et jusqu'à 6 h du matin. */
export const hourSlot = (hour: number) => {
  if (hour >= 23 || hour < 6) {
    return 2
  }
  return hour >= 21 ? 1 : 0
}

/** Heure locale du début de la partie. */
const slotOf = (game: Game) =>
  hourSlot(
    new Date(
      new Date(game.endedAt).getTime() - game.duration * 1000,
    ).getHours(),
  )

function streaks(games: Game[]) {
  let streak = 0
  let bestStreak = 0
  for (const { win } of games) {
    streak = win ? streak + 1 : 0
    bestStreak = Math.max(bestStreak, streak)
  }
  return { streak, bestStreak }
}

function championStats(games: Game[], run: Run) {
  return [...new Set(games.map((game) => game.championId))]
    .map((championId) => {
      const own = games.filter((game) => game.championId === championId)
      const wins = own.filter((game) => game.win).length
      return {
        championId,
        games: own.length,
        wins,
        winrate: wins / own.length,
        kills: sum(own, (g) => g.kills) / own.length,
        deaths: sum(own, (g) => g.deaths) / own.length,
        assists: sum(own, (g) => g.assists) / own.length,
        kda: kdaOf(own),
        cs: csOf(own),
        minutes: Math.round(sum(own, (g) => g.duration) / own.length / 60),
        fallen: run.fallen.find((one) => one.championId === championId)?.cause,
      }
    })
    .sort((a, b) => b.winrate - a.winrate || b.games - a.games)
}

/** Resté le plus longtemps dans l'équipe sans être joué une seule fois. */
function dudOf(games: Game[]) {
  const played = new Set(games.map((game) => game.championId))
  const benched = [...new Set(games.flatMap((game) => game.team))]
    .filter((id) => !played.has(id))
    .map((championId) => ({
      championId,
      games: games.filter((game) => game.team.includes(championId)).length,
    }))
  return top(benched, (one) => one.games)
}

/** Vivants après chaque partie, le départ d'abord. */
function aliveCurve(games: Game[], run: Run) {
  // Un lien tombé avant la première partie ne figure dans aucune.
  let count =
    run.starters.length - run.fallen.filter((one) => one.game === 0).length
  const points = [{ count, changes: [] as Game['events'] }]
  for (const { events } of games) {
    const changes = events.filter(
      ({ type }) =>
        type === 'captured' ||
        type === 'died' ||
        type === 'left' ||
        type === 'linked',
    )
    for (const { type } of changes) {
      count += type === 'captured' ? 1 : -1
    }
    points.push({ count, changes })
  }
  return points
}

/** Tout ce que montre l'onglet Stats ; rien tant qu'aucune partie ne compte. */
export function runStats(run: Run) {
  const games = run.history.filter((game) => !game.remake).reverse()
  if (games.length === 0) {
    return null
  }
  const wins = games.filter((game) => game.win).length
  const champions = championStats(games, run)
  const spun = games.filter((game) => game.roulette)
  const missed = spun.filter((game) => !game.roulette?.candidates.length)
  const killers = games.flatMap((game) => game.killedBy)
  const record = top(run.past, (past) => past.wins)
  return {
    games,
    wins,
    losses: games.length - wins,
    winrate: wins / games.length,
    kills: sum(games, (g) => g.kills),
    deaths: sum(games, (g) => g.deaths),
    assists: sum(games, (g) => g.assists),
    kda: kdaOf(games),
    ...streaks(games),
    roulettes: {
      won: spun.length - missed.length,
      total: spun.length,
      missedBy: missed[0]?.championId ?? null,
    },
    champions,
    // Un seul match ne fait pas un MVP, sauf s'il n'y a rien d'autre.
    mvp:
      top(
        champions.filter((one) => one.games > 1),
        (one) => one.kda,
      ) ?? top(champions, (one) => one.kda),
    carry: top(games, (game) => game.kills),
    dud: dudOf(games),
    alive: aliveCurve(games, run),
    hours: [0, 1, 2].map((slot) => {
      const own = games.filter((game) => slotOf(game) === slot)
      return { games: own.length, wins: own.filter((g) => g.win).length }
    }),
    lateDeath: games
      .filter((game) => slotOf(game) === 2)
      .flatMap((game) => game.events)
      .find((event) => event.type === 'died')?.championId,
    nemeses: [...new Set(killers)]
      .map((championId) => ({
        championId,
        count: killers.filter((id) => id === championId).length,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3),
    minutes: Math.round(sum(games, (g) => g.duration) / 60),
    csPerMinute: csOf(games),
    mostDeaths: top(games, (game) => game.deaths),
    toBeat:
      record && record.wins >= run.wins
        ? { name: record.name, wins: record.wins + 1 - run.wins }
        : null,
  }
}

export type RunStats = NonNullable<ReturnType<typeof runStats>>

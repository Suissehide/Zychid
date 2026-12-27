import { accountCluster, matchCluster, type Region } from './regions'
import type {
  Account,
  LeagueEntry,
  Match,
  Summoner,
  TftMatch,
  Timeline,
} from './types'

export class RiotError extends Error {
  readonly status: number
  constructor(status: number) {
    super(`Riot a répondu ${status || 'hors délai'}`)
    this.status = status
  }
}

// Limites d'une clé personnelle, comptées par serveur Riot.
const LIMITS = [
  { max: 20, ms: 1000 },
  { max: 100, ms: 120_000 },
]
const LONGEST = 120_000

/** Le plus d'identifiants que Riot donne à la fois. */
export const PAGE = 100

const ATTEMPTS = 3
const MAX_WAIT = 10
// Une clé toute neuve reçoit parfois des 401 passagers.
const canRetry = (status: number) =>
  status === 0 || status === 401 || status === 429 || status >= 500

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms))

// ponytail: compteur en mémoire, à déplacer en base si le back tourne en plusieurs exemplaires.
function createThrottle() {
  const sent = new Map<string, number[]>()
  return async (host: string) => {
    for (;;) {
      const now = Date.now()
      const times = (sent.get(host) ?? []).filter((t) => t > now - LONGEST)
      const wait = Math.max(
        ...LIMITS.map(({ max, ms }) => {
          const oldest = times.at(-max)
          return oldest === undefined ? 0 : oldest + ms - now
        }),
      )
      if (wait <= 0) {
        sent.set(host, [...times, now])
        return
      }
      await sleep(wait)
    }
  }
}

export function createRiotClient(key: string, request: typeof fetch = fetch) {
  const throttle = createThrottle()

  const attempt = async (server: string, path: string) => {
    await throttle(server)
    return request(`https://${server}.api.riotgames.com${path}`, {
      headers: { 'X-Riot-Token': key },
      signal: AbortSignal.timeout(10_000),
    }).catch(() => null)
  }

  const get = async <T>(server: string, path: string): Promise<T> => {
    for (let tries = 1; ; tries++) {
      const response = await attempt(server, path)
      if (response?.ok) {
        return response.json() as Promise<T>
      }
      const status = response?.status ?? 0
      const seconds = Number(response?.headers.get('retry-after') ?? tries)
      if (!canRetry(status) || tries === ATTEMPTS || seconds > MAX_WAIT) {
        throw new RiotError(status)
      }
      await sleep(seconds * 1000)
    }
  }
  const text = encodeURIComponent

  return {
    account: (region: Region, gameName: string, tagLine: string) =>
      get<Account>(
        accountCluster(region),
        `/riot/account/v1/accounts/by-riot-id/${text(gameName)}/${text(tagLine)}`,
      ),
    summoner: (region: Region, puuid: string) =>
      get<Summoner>(
        region,
        `/lol/summoner/v4/summoners/by-puuid/${text(puuid)}`,
      ),
    leagues: (region: Region, puuid: string) =>
      get<LeagueEntry[]>(
        region,
        `/lol/league/v4/entries/by-puuid/${text(puuid)}`,
      ),
    matchIds: (region: Region, puuid: string, queue: number, since: Date) =>
      get<string[]>(
        matchCluster(region),
        `/lol/match/v5/matches/by-puuid/${text(puuid)}/ids?queue=${queue}&startTime=${Math.floor(since.getTime() / 1000)}&count=100`,
      ),
    /** Toutes les files, de la plus récente à la plus ancienne. */
    allMatchIds: (region: Region, puuid: string, since: Date, start: number) =>
      get<string[]>(
        matchCluster(region),
        `/lol/match/v5/matches/by-puuid/${text(puuid)}/ids?startTime=${Math.floor(since.getTime() / 1000)}&start=${start}&count=${PAGE}`,
      ),
    match: (region: Region, id: string) =>
      get<Match>(matchCluster(region), `/lol/match/v5/matches/${text(id)}`),
    timeline: (region: Region, id: string) =>
      get<Timeline>(
        matchCluster(region),
        `/lol/match/v5/matches/${text(id)}/timeline`,
      ),
    tftLeagues: (region: Region, puuid: string) =>
      get<LeagueEntry[]>(region, `/tft/league/v1/by-puuid/${text(puuid)}`),
    /** Toutes les files : Riot ne sait pas les trier ici. */
    tftMatchIds: (region: Region, puuid: string, since?: Date, start = 0) =>
      get<string[]>(
        matchCluster(region),
        `/tft/match/v1/matches/by-puuid/${text(puuid)}/ids?${since ? `startTime=${Math.floor(since.getTime() / 1000)}&start=${start}&count=${PAGE}` : 'count=1'}`,
      ),
    tftMatch: (region: Region, id: string) =>
      get<TftMatch>(matchCluster(region), `/tft/match/v1/matches/${text(id)}`),
  }
}

export type RiotClient = ReturnType<typeof createRiotClient>

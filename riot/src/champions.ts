const DDRAGON = 'https://ddragon.leagueoflegends.com'
const TTL = 6 * 60 * 60 * 1000

export interface Champion {
  id: number
  /** Nom technique, utilisé dans les adresses des images. */
  key: string
  fr: string
  en: string
}

export interface ChampionList {
  version: string
  champions: Champion[]
}

const json = async <T>(url: string) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
  if (!response.ok) {
    throw new Error(`Data Dragon a répondu ${response.status}`)
  }
  return response.json() as Promise<T>
}

type Data = Record<string, { key: string; id: string; name: string }>

async function load(): Promise<ChampionList> {
  const [version] = await json<[string]>(`${DDRAGON}/api/versions.json`)
  const names = async (locale: string) =>
    (
      await json<{ data: Data }>(
        `${DDRAGON}/cdn/${version}/data/${locale}/champion.json`,
      )
    ).data
  const [fr, en] = await Promise.all([names('fr_FR'), names('en_US')])
  return {
    version,
    champions: Object.values(fr).map(({ key, id, name }) => ({
      id: Number(key),
      key: id,
      fr: name,
      en: en[id]?.name ?? name,
    })),
  }
}

/** Relit la liste toutes les 6 heures, et garde l'ancienne si Riot ne répond pas. */
export function createChampions(read = load) {
  let cached: { list: ChampionList; at: number } | undefined
  let pending: Promise<ChampionList> | undefined
  return () => {
    if (cached && Date.now() - cached.at < TTL) {
      return Promise.resolve(cached.list)
    }
    pending ??= read()
      .then((list) => {
        cached = { list, at: Date.now() }
        return list
      })
      .catch((error) => {
        if (cached) {
          return cached.list
        }
        throw error
      })
      .finally(() => {
        pending = undefined
      })
    return pending
  }
}

export type Champions = ReturnType<typeof createChampions>

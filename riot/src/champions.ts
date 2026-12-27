import { createCache } from './cache'

const DDRAGON = 'https://ddragon.leagueoflegends.com'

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

export const json = async <T>(path: string) => {
  const response = await fetch(`${DDRAGON}${path}`, {
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    throw new Error(`Data Dragon a répondu ${response.status}`)
  }
  return response.json() as Promise<T>
}

type Data = Record<string, { key: string; id: string; name: string }>

async function load(): Promise<ChampionList> {
  const [version] = await json<[string]>('/api/versions.json')
  const names = async (locale: string) =>
    (await json<{ data: Data }>(`/cdn/${version}/data/${locale}/champion.json`))
      .data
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

export const createChampions = (read = load) => createCache(read)

export type Champions = ReturnType<typeof createChampions>

export interface Item {
  id: number
  fr: string
  en: string
}

async function loadItems(): Promise<Item[]> {
  const [version] = await json<[string]>('/api/versions.json')
  const names = async (locale: string) =>
    (
      await json<{ data: Record<string, { name: string }> }>(
        `/cdn/${version}/data/${locale}/item.json`,
      )
    ).data
  const [fr, en] = await Promise.all([names('fr_FR'), names('en_US')])
  return Object.entries(fr).map(([id, { name }]) => ({
    id: Number(id),
    fr: name,
    en: en[id]?.name ?? name,
  }))
}

/** Les noms des objets de LoL. */
export const createItems = (read = loadItems) => createCache(read)

export type Items = ReturnType<typeof createItems>

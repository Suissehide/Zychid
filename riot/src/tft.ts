import { createCache } from './cache'
import { json } from './champions'
import type { TftMatch } from './types'

/** Une unité ou un trait du set en cours, avec les noms de fichier de ses images. */
export interface TftPiece {
  id: string
  fr: string
  en: string
  /** Vide quand Riot ne fournit pas d'image. */
  icon: string | null
  /** Grande image, pour les unités seulement. */
  art: string | null
}

export interface TftSet {
  version: string
  units: TftPiece[]
  traits: TftPiece[]
}

type Data = Record<
  string,
  { id: string; name: string; image?: { full?: string; icon?: string } }
>

async function load(): Promise<TftSet> {
  const [version] = await json<[string]>('/api/versions.json')
  const read = async (locale: string, file: string) =>
    (
      await json<{ data: Data }>(
        `/cdn/${version}/data/${locale}/tft-${file}.json`,
      )
    ).data
  const pieces = async (file: string) => {
    const [en, fr] = await Promise.all([
      read('en_US', file),
      // Le site reste utilisable si un set sort sans sa traduction.
      read('fr_FR', file).catch((): Data => ({})),
    ])
    return Object.entries(en).map(([key, { id, name, image }]) => ({
      id,
      fr: fr[key]?.name || name,
      en: name,
      icon: image?.icon || image?.full || null,
      art: image?.full || null,
    }))
  }
  const [units, traits] = await Promise.all([
    pieces('champion'),
    pieces('trait'),
  ])
  return { version, units, traits }
}

export const createTftSet = (read = load) => createCache(read)

export type TftSets = ReturnType<typeof createTftSet>

export interface TftTrait {
  id: string
  units: number
  style: number
}

export interface TftUnit {
  id: string
  stars: number
  items: number
}

const TOP = 4

/** Dans le top 4 : le bon résultat, qui compte comme une victoire. */
export const isTop4 = ({ placement }: { placement: number }) => placement <= TOP

/** La partie vue par un joueur. */
export function readTftGame({ info, metadata }: TftMatch, puuid: string) {
  const me = info.participants.find((one) => one.puuid === puuid)
  if (!me) {
    throw new Error(`Joueur absent de la partie ${metadata.match_id}`)
  }
  const length = info.game_length * 1000
  const start = info.gameCreation ?? info.game_datetime - length
  return {
    placement: me.placement,
    remake: info.endOfGameResult?.startsWith('Abort') ?? false,
    level: me.level,
    set: info.tft_set_number,
    duration: Math.round(me.time_eliminated || info.game_length),
    // Riot ne dit pas quel est le trait principal : celui qui réunit le plus d'unités.
    traits: me.traits
      .filter(({ tier_current: tier }) => tier > 0)
      .map(
        ({ name, num_units: units, style }): TftTrait => ({
          id: name,
          units,
          style,
        }),
      )
      .sort((a, b) => b.units - a.units || b.style - a.style),
    // Les plus équipées portent la composition.
    units: me.units
      .map((unit) => ({
        id: unit.character_id,
        stars: unit.tier,
        items: unit.itemNames?.length ?? 0,
        rarity: unit.rarity,
      }))
      .sort(
        (a, b) => b.items - a.items || b.stars - a.stars || b.rarity - a.rarity,
      )
      .map(({ rarity: _, ...unit }): TftUnit => unit),
    startedAt: new Date(start),
    endedAt: new Date(Math.max(info.game_datetime, start + length)),
  }
}

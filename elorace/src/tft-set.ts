import { useQuery } from '@tanstack/react-query'
import { read } from '@zychid/ui/site/api'
import { useMemo } from 'react'

import { useLanguage } from './i18n'
import { keyOf, readable } from './tft'

interface Piece {
  id: string
  fr: string
  en: string
  icon: string | null
  art: string | null
}

const query = read<{ version: string; units: Piece[]; traits: Piece[] }>(
  '/tft/set',
  Number.POSITIVE_INFINITY,
)

/** Noms et images des unités et des traits du set en cours. */
export function useTftSet(isNeeded = true) {
  const { locale } = useLanguage()
  const { data } = useQuery({ ...query, enabled: isNeeded })
  return useMemo(() => {
    const finder = (folder: string, pieces: Piece[] = []) => {
      const byKey = new Map(pieces.map((one) => [keyOf(one.id), one]))
      const image = (file?: string | null) =>
        file
          ? `https://ddragon.leagueoflegends.com/cdn/${data?.version}/img/${folder}/${file}`
          : undefined
      return (id: string) => {
        const found = byKey.get(keyOf(id))
        return {
          name: found?.[locale] ?? readable(id),
          en: found?.en ?? readable(id),
          icon: image(found?.icon),
          art: image(found?.art),
        }
      }
    }
    return {
      unit: finder('tft-champion', data?.units),
      trait: finder('tft-trait', data?.traits),
    }
  }, [data, locale])
}

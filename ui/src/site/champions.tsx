import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { queries } from './api'
import { useLanguage } from './language'

const CDN = 'https://ddragon.leagueoflegends.com/cdn'

/** Champions montrés dans les pages fixes : les numéros de Riot ne changent pas. */
export const HEROES = {
  ahri: 103,
  ashe: 22,
  garen: 86,
  jinx: 222,
  leona: 89,
  lux: 99,
  morgana: 25,
  sona: 37,
  teemo: 17,
  thresh: 412,
  yasuo: 157,
  zyra: 143,
}

/** Grandes images cadrées à la main ; les autres prennent la version centrée. */
const FRAMED = new Set([
  HEROES.ahri,
  HEROES.garen,
  HEROES.jinx,
  HEROES.lux,
  HEROES.yasuo,
])

export function useChampions() {
  const { locale } = useLanguage()
  const { data } = useQuery(queries.champions)
  return useMemo(() => {
    const byId = new Map(data?.champions.map((one) => [one.id, one]))
    // Seul nom de fichier qui diffère de la clé donnée par Riot.
    const file = (id: number) =>
      byId.get(id)?.key.replace('Fiddlesticks', 'FiddleSticks')
    const image = (folder: string) => (id: number) =>
      byId.has(id)
        ? `${CDN}/img/champion/${folder}/${file(id)}_0.jpg`
        : undefined
    return {
      name: (id?: number) => byId.get(id ?? 0)?.[locale] ?? '…',
      /** Le champion qui porte ce nom anglais, s'il y en a un. */
      named: (en: string) => data?.champions.find((one) => one.en === en)?.id,
      key: (id: number) => byId.get(id)?.key ?? '',
      tile: image('tiles'),
      art: (id: number) =>
        FRAMED.has(id)
          ? { image: image('splash')(id), focus: '97% 0' }
          : { image: image('centered')(id), focus: '50% 15%' },
      icon: (id: number) =>
        data ? `${CDN}/${data.version}/img/profileicon/${id}.png` : undefined,
    }
  }, [data, locale])
}

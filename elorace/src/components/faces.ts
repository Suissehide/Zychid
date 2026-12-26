import { useChampions } from '@zychid/ui/site/champions'

import type { Row } from '../api'
import { useTftSet } from '../tft-set'

type Faced = Pick<Row, 'champion' | 'unit'>

/** L'image d'un joueur : son champion le plus joué, ou son unité sur TFT. */
export function useFaces(isTft = false) {
  const champions = useChampions()
  const { unit } = useTftSet(isTft)
  return {
    tile: (row: Faced) => {
      if (row.unit) {
        const { name, icon } = unit(row.unit.id)
        return { name, src: icon }
      }
      return row.champion
        ? {
            name: champions.name(row.champion),
            src: champions.tile(row.champion),
          }
        : undefined
    },
    art: (row: Faced): { image?: string; focus?: string } => {
      if (row.unit) {
        const { en, art } = unit(row.unit.id)
        // Les grandes images de TFT font 256 pixels de large : floues ici.
        const champion = champions.named(en)
        return champion
          ? champions.art(champion)
          : { image: art, focus: '50% 15%' }
      }
      return row.champion ? champions.art(row.champion) : {}
    },
  }
}

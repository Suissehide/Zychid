import type { TftPiece, TftSet } from '@zychid/riot/tft'

const piece = (id: string, en: string, fr = en): TftPiece => ({
  id,
  en,
  fr,
  icon: `${id}.png`,
  art: `${id}_Splash.png`,
})

/** Extrait figé du set en cours : les tests tournent sans Internet. */
export const TFT_SET: TftSet = {
  version: '16.24.1',
  units: [
    piece('DA_19_Ahri', 'Ahri'),
    piece('DA_Garen19', 'Garen'),
    piece('DA_Jinx19', 'Jinx'),
    piece('DA_Lux19', 'Lux'),
  ],
  traits: [
    piece('DA_Arcanist19', 'Arcanist', 'Arcaniste'),
    piece('DA_Bastion19', 'Bastion'),
    // Riot livre parfois un trait sans image.
    { ...piece('DA_Duelist19', 'Duelist', 'Duelliste'), icon: null },
  ],
}

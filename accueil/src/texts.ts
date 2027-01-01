import { useLanguage as useSiteLanguage } from '@zychid/ui/site/language'
import {
  type CommonTexts,
  en as commonEn,
  fr as commonFr,
} from '@zychid/ui/site/texts'

/** Demandés par tous les sites, mais rien ici ne peut être privé ou en panne. */
const problems = {} as CommonTexts['problems']

const fr = {
  ...commonFr('Zychid'),
  problems,
  title: 'On joue à quoi ?',
  text: 'Des défis entre potes sur tes vraies parties. Choisis le tien.',
  sites: {
    nuzlol:
      'Un Nuzlocke sur LoL. Cinq champions au pif, et quand tu perds, celui que tu joues meurt.',
    elorace:
      'La course au climb, sur LoL ou TFT. Tu cales les dates, tu balances le lien, et on voit qui finit devant.',
  },
  go: 'C’est parti',
  sameTitle: 'Pareil partout',
  same: [
    [
      'Un seul compte',
      'Tu te connectes de la même façon, et tes comptes Riot te suivent d’un site à l’autre.',
    ],
    ['Rien à saisir', 'Tu fais tes parties, on les récupère chez Riot.'],
    ['Entre potes', 'Tu envoies un lien, ils te rejoignent.'],
  ],
}

const en: typeof fr = {
  ...commonEn('Zychid'),
  problems,
  title: 'What are we playing?',
  text: 'Challenges with friends, on your real games. Pick yours.',
  sites: {
    nuzlol:
      'A Nuzlocke on LoL. Five random champions, and when you lose, the one you played dies.',
    elorace:
      'The race to climb, on LoL or TFT. Set the dates, send the link, and see who finishes ahead.',
  },
  go: 'Let’s go',
  sameTitle: 'Same everywhere',
  same: [
    [
      'One account',
      'You sign in the same way, and your Riot accounts follow you from one site to the other.',
    ],
    ['Nothing to enter', 'You play your games, we get them from Riot.'],
    ['With friends', 'Send a link and they join you.'],
  ],
}

export const TEXTS = { fr, en }
export const useLanguage = useSiteLanguage<typeof fr>

import type { Stream, TwitchClient } from './client'

type Demo = Omit<Stream, 'channelId' | 'startedAt'> & { minutes: number }

/** Les lives des joueurs de « npm run demo », selon l'identifiant de leur chaîne. */
export const DEMO_STREAMS: Record<string, Demo> = {
  'demo-nyxelle': {
    login: 'nyxelle_joue',
    game: 'lol',
    title: 'Objectif Platine avant dimanche',
    viewers: 42,
    minutes: 80,
    thumbnail:
      'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Zyra_0.jpg',
  },
  'demo-kaelvyr': {
    login: 'kaelvyr',
    game: 'lol',
    title:
      'Road to Platine, ce soir on lâche rien, je joue que Yasuo et je lis le chat entre deux games, viens me dire que je suis mauvais, ça m’aide à',
    viewers: 12_400,
    minutes: 365,
    thumbnail:
      'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Yasuo_0.jpg',
  },
  'demo-torvak': {
    login: 'torvak_gg',
    game: 'lol',
    title: '',
    viewers: 0,
    minutes: 2,
    thumbnail: '',
  },
  'demo-soraline': {
    login: 'soraline',
    game: 'tft',
    title: 'TFT tranquille',
    viewers: 7,
    minutes: 45,
    thumbnail: '',
  },
}

/** Sans identifiants Twitch, en développement : de quoi voir les lives sur les données de démonstration. */
export const createDemoTwitch = (): TwitchClient => ({
  streams: (channelIds) =>
    Promise.resolve(
      channelIds.flatMap((channelId) => {
        const stream = DEMO_STREAMS[channelId]
        if (!stream) {
          return []
        }
        const { minutes, ...rest } = stream
        const startedAt = new Date(Date.now() - minutes * 60_000).toISOString()
        return [{ ...rest, channelId, startedAt }]
      }),
    ),
})

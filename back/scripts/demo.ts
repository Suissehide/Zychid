// Usage : npm run demo. Recrée les joueurs, le groupe, les runs et les défis de démonstration.
import { createChampions } from '@zychid/riot/champions'
import { createTftSet } from '@zychid/riot/tft'

import type { Prisma } from '../src/generated/client'
import type {
  Fallen,
  Member,
  Roulette,
  RunEvent,
  RunState,
} from '../src/main/domain/nuzlol/engine'
import { createPrisma } from '../src/main/infra/orm/prisma'
import { DEMO_SUBJECT } from '../src/main/interfaces/http/auth.routes'
import { addChallenges } from './demo-elorace'

if (process.env.DEV_LOGIN !== 'true') {
  throw new Error('Réservé au développement : mets DEV_LOGIN=true dans .env')
}

const HOUR = 3_600_000
const before = (hours: number) => new Date(Date.now() - hours * HOUR)
const json = (value: unknown) => value as Prisma.InputJsonValue

const prisma = createPrisma(process.env.DATABASE_URL ?? '')
const { champions } = await createChampions()()
const id = (key: string) => {
  const found = champions.find((champion) => champion.key === key)
  if (!found) {
    throw new Error(`Champion inconnu : ${key}`)
  }
  return found.id
}

const member = (key: string, loyalty = 10, energy = 5, rest = 0): Member => ({
  championId: id(key),
  loyalty,
  energy,
  rest,
})

type Loss = [key: string, game: number, cause?: 'left']
const fallenOf = (losses: Loss[]): Fallen[] =>
  losses.map(([key, game, cause]) => ({
    championId: id(key),
    game,
    cause: cause ?? 'died',
  }))

interface DemoRun {
  name: string
  userId: string
  groupId?: string
  isPublic?: boolean
  start: number
  end?: number
  lastGame?: number
  games: number
  wins: number
  team: Member[]
  storage?: Member[]
  losses?: Loss[]
  /** Champion et partie où la roulette l'a donné. */
  captured?: [string, number][]
  /** Champions joués aux parties gagnées, du plus récent au plus ancien. */
  played: string[]
  /** Parties au détail, de la première à la dernière : kills, morts, assistances, minutes, CS par minute. */
  scores?: [string, number, number, number, number, number][]
  /** La prochaine partie met la roulette en jeu. */
  roulette?: boolean
  lostRoulette?: number
  /** Roulette de la dernière partie, pas encore lancée. */
  waiting?: Roulette
}

const KILLERS =
  'Yasuo Yasuo Zyra Yasuo Garen Zyra Yasuo Garen Zyra Yasuo Garen Zyra'.split(
    ' ',
  )
const OTHERS =
  'Zed Vi Ashe Nasus Annie Syndra Morgana Leona Braum Sona Ornn Sion Shen Zac Poppy Orianna Maokai Soraka Fiora Darius'.split(
    ' ',
  )
const killerAt = (index: number) =>
  KILLERS[index] ?? OTHERS[index % OTHERS.length] ?? 'Zed'

const startersOf = ({
  team,
  storage = [],
  losses = [],
  captured = [],
}: DemoRun) =>
  [
    ...[...team, ...storage].map((one) => one.championId),
    ...losses.map(([key]) => id(key)),
  ].filter((one) => !captured.some(([key]) => id(key) === one))

/** Équipe au début d'une partie. */
const teamAt = (run: DemoRun, number: number) =>
  [
    ...startersOf(run),
    ...(run.captured ?? [])
      .filter(([, at]) => at < number)
      .map(([key]) => id(key)),
  ]
    .filter(
      (one) => !run.losses?.some(([key, at]) => at < number && id(key) === one),
    )
    .slice(0, 5)

function rouletteOf(run: DemoRun, number: number): Roulette | undefined {
  if (run.waiting && number === run.games) {
    return run.waiting
  }
  if (run.lostRoulette === number) {
    return { candidates: [], winner: null }
  }
  const captured = run.captured?.find(([, game]) => game === number)
  return captured
    ? {
        candidates: [
          captured[0],
          killerAt(number + 20),
          killerAt(number + 21),
        ].map((key, index) => ({ championId: id(key), kills: 3 - index })),
        winner: id(captured[0]),
      }
    : undefined
}

/** Fabrique un historique cohérent avec l'équipe et les morts données. */
function gamesOf(run: DemoRun) {
  const losses = run.losses ?? []
  const last = run.lastGame ?? run.end ?? 1
  let deathCount = 0
  return Array.from({ length: run.games }, (_, index) => {
    const number = run.games - index
    const died = losses.find(([, game, cause]) => game === number && !cause)
    const left = losses.find(([, game, cause]) => game === number && cause)
    const [played, kills, deaths, assists, minutes, csPerMinute] = run.scores?.[
      number - 1
    ] ?? [
      died?.[0] ?? run.played[index % run.played.length] ?? 'Ahri',
      died ? 2 : 4 + ((number * 3) % 8),
      died ? 7 : 1 + (number % 5),
      4 + ((number * 5) % 14),
      24 + ((number * 7) % 15),
      6,
    ]
    const events: RunEvent[] = []
    if (left) {
      events.push({ type: 'left', championId: id(left[0]) })
    }
    if (died) {
      events.push({ type: 'died', championId: id(died[0]) })
    }
    if (died && run.end && index === 0) {
      events.push({ type: 'over' })
    }
    const roulette = rouletteOf(run, number)
    return {
      matchId: `DEMO_${number}`,
      number,
      championId: id(played),
      win: !died,
      remake: false,
      kills,
      deaths,
      assists,
      cs: Math.round(csPerMinute * minutes),
      killedBy: Array.from({ length: deaths }, () =>
        id(killerAt(deathCount++)),
      ),
      team: teamAt(run, number),
      duration: 60 * minutes,
      endedAt: before(last + index * 1.3 + Math.floor(index / 3) * 16),
      events: json(events),
      roulette: roulette && json(roulette),
    }
  })
}

async function addRun(run: DemoRun) {
  const state: RunState = {
    team: run.team,
    storage: run.storage ?? [],
    fallen: fallenOf(run.losses ?? []),
    games: run.games,
    wins: run.wins,
    captures: run.captured?.length ?? 0,
    roulette: run.roulette ?? false,
    pending: run.waiting?.winner ? [run.waiting.winner] : [],
    moves: [],
  }
  await prisma.run.create({
    data: {
      name: run.name,
      userId: run.userId,
      groupId: run.groupId,
      isPublic: run.isPublic ?? true,
      queues: [420],
      captureOn: run.waiting ? 'assists' : 'kills',
      starters: startersOf(run),
      state: json(state),
      startedAt: before(run.start),
      endedAt: run.end ? before(run.end) : null,
      readAt: before(0.03),
      triedAt: before(0.03),
      games: { create: gamesOf(run) },
    },
  })
}

await prisma.user.deleteMany({
  where: { identities: { some: { subject: { startsWith: 'demo-' } } } },
})
const addUser = (displayName: string, subject: string) =>
  prisma.user.create({
    data: {
      displayName,
      identities: { create: { provider: 'discord', subject } },
    },
  })
const leo = await addUser('Léo', DEMO_SUBJECT)
const mira = await addUser('Mira', 'demo-mira')
const sacha = await addUser('Sacha', 'demo-sacha')
const ines = await addUser('Inès', 'demo-ines')
const noe = await addUser('Noé', 'demo-noe')
const tom = await addUser('Tom', 'demo-tom')
const jade = await addUser('Jade', 'demo-jade')
const eliott = await addUser('Eliott', 'demo-eliott')

await prisma.riotAccount.createMany({
  data: [
    {
      puuid: 'demo-1',
      gameName: 'Léo',
      tagLine: 'EUW',
      region: 'euw1',
      tier: 'GOLD',
      division: 'II',
      leaguePoints: 60,
      userId: leo.id,
    },
    {
      puuid: 'demo-2',
      gameName: 'Léo du soir',
      tagLine: '1234',
      region: 'eun1',
      tier: 'SILVER',
      division: 'IV',
      leaguePoints: 30,
      userId: leo.id,
    },
  ],
})

const group = await prisma.group.create({
  data: {
    name: 'Les copains',
    ownerId: leo.id,
    inviteCode: 'demo-copains',
    inviteExpiresAt: before(-30 * 24),
    members: {
      create: [leo, mira, sacha, ines, noe, tom].map((user) => ({
        userId: user.id,
      })),
    },
  },
})
const groupId = group.id

await addRun({
  name: 'Noël',
  userId: leo.id,
  groupId,
  start: 13 * 24,
  lastGame: 0.05,
  games: 14,
  wins: 12,
  team: [
    member('Yasuo', 2),
    member('Garen', 4),
    member('Lux', 8, 0, 2),
    member('Ahri', 10, 2),
  ],
  losses: [
    ['Jinx', 7],
    ['Thresh', 9],
    ['Teemo', 12, 'left'],
  ],
  captured: [
    ['Teemo', 2],
    ['Garen', 8],
  ],
  lostRoulette: 7,
  roulette: true,
  played: [],
  scores: [
    ['Ahri', 9, 2, 7, 31, 7.2],
    ['Yasuo', 8, 4, 5, 27, 7.6],
    ['Lux', 4, 3, 14, 35, 1.3],
    ['Jinx', 12, 3, 6, 34, 6.8],
    ['Thresh', 1, 3, 22, 32, 1],
    ['Yasuo', 11, 4, 4, 29, 7.6],
    ['Jinx', 2, 7, 4, 34, 6.8],
    ['Thresh', 2, 4, 19, 33, 1],
    ['Thresh', 1, 6, 12, 31, 1],
    ['Lux', 4, 5, 18, 38, 1.3],
    ['Lux', 5, 1, 12, 33, 1.3],
    ['Lux', 3, 2, 15, 26, 1.3],
    ['Ahri', 11, 4, 6, 31, 7.2],
    ['Ahri', 8, 3, 11, 28, 7.2],
  ],
})
await addRun({
  name: 'Sans filet',
  userId: leo.id,
  isPublic: false,
  start: 4 * 24,
  lastGame: 20,
  games: 10,
  wins: 9,
  team: [
    member('Zyra', 10, 4),
    member('Garen', 7),
    member('Lux', 6),
    member('Braum', 3),
    member('Sona', 4),
  ],
  storage: [
    member('Jinx'),
    member('Ahri', 8),
    member('Yasuo', 6, 4),
    member('Leona'),
  ],
  losses: [['Vi', 4]],
  captured: [
    ['Sona', 2],
    ['Jinx', 3],
    ['Ahri', 5],
    ['Yasuo', 7],
    ['Leona', 8],
  ],
  waiting: {
    candidates: [
      { championId: id('Ashe'), kills: 3 },
      { championId: id('Morgana'), kills: 2 },
      { championId: id('Nasus'), kills: 2 },
      { championId: id('Thresh'), kills: 0 },
      { championId: id('Annie'), kills: 0 },
    ],
    winner: id('Morgana'),
  },
  played: ['Zyra', 'Garen', 'Lux'],
})
for (const [name, wins, days] of [
  ['Deuxième essai', 8, 17],
  ['Que des supports', 14, 28],
  ['Halloween', 5, 56],
  ['Trop vite', 1, 65],
] as const) {
  await addRun({
    name,
    userId: leo.id,
    start: (days + 6) * 24,
    end: days * 24,
    games: wins + 5,
    wins,
    team: [],
    losses: ['Sona', 'Lux', 'Braum', 'Zyra', 'Leona'].map((key, index) => [
      key,
      wins + 1 + index,
    ]),
    played: ['Leona', 'Lux'],
  })
}
await addRun({
  name: 'Été',
  userId: leo.id,
  start: 140 * 24,
  end: 117 * 24,
  games: 31,
  wins: 19,
  team: [],
  losses: [
    ['Jinx', 7],
    ['Thresh', 9],
    ['Teemo', 12, 'left'],
    ['Yasuo', 16, 'left'],
    ['Lux', 18],
    ['Leona', 19],
    ['Ashe', 21],
    ['Ahri', 23],
    ['Zyra', 24],
    ['Sona', 26],
    ['Morgana', 27],
    ['Braum', 28],
    ['Vi', 30],
    ['Garen', 31],
  ],
  captured: [
    ['Leona', 2],
    ['Ashe', 3],
    ['Zyra', 5],
    ['Sona', 8],
    ['Morgana', 10],
    ['Braum', 11],
    ['Vi', 13],
    ['Lux', 14],
    ['Yasuo', 6],
  ],
  played: ['Garen', 'Ahri', 'Ahri', 'Lux', 'Garen', 'Ahri'],
})
await addRun({
  name: 'Zen',
  userId: mira.id,
  groupId,
  start: 12 * 24,
  lastGame: 0.1,
  games: 18,
  wins: 15,
  team: [
    member('Zyra', 9),
    member('Lux', 7),
    member('Leona', 6),
    member('Ashe', 8),
    member('Ahri', 5),
  ],
  storage: [member('Braum', 10, 4)],
  losses: [
    ['Vi', 5],
    ['Sona', 11],
    ['Jinx', 18],
  ],
  captured: [
    ['Ahri', 2],
    ['Lux', 4],
    ['Braum', 8],
    ['Ashe', 12],
  ],
  played: ['Braum', 'Zyra', 'Ashe', 'Lux'],
})
await addRun({
  name: 'Full tank',
  userId: sacha.id,
  groupId,
  start: 10 * 24,
  lastGame: 3,
  games: 18,
  wins: 11,
  team: [member('Garen', 6), member('Nasus', 8), member('Leona', 10)],
  losses: [
    ['Braum', 3],
    ['Poppy', 5],
    ['Sion', 7],
    ['Ornn', 9],
    ['Zac', 11],
    ['Maokai', 13],
    ['Shen', 15],
  ],
  captured: [
    ['Zac', 2],
    ['Maokai', 4],
    ['Shen', 8],
    ['Garen', 12],
    ['Leona', 18],
  ],
  played: ['Nasus', 'Garen'],
})
await addRun({
  name: 'Une dernière',
  userId: ines.id,
  groupId,
  start: 11 * 24,
  end: 30,
  games: 17,
  wins: 9,
  team: [],
  losses: [
    ['Ashe', 2],
    ['Sona', 4],
    ['Vi', 6],
    ['Zyra', 8],
    ['Annie', 10],
    ['Jinx', 12],
    ['Lux', 15],
    ['Soraka', 17],
  ],
  captured: [
    ['Jinx', 3],
    ['Lux', 5],
    ['Soraka', 9],
  ],
  played: ['Soraka', 'Lux'],
})
await addRun({
  name: 'Midlane',
  userId: noe.id,
  groupId,
  start: 9 * 24,
  lastGame: 26,
  games: 10,
  wins: 7,
  team: [member('Annie', 7), member('Syndra', 10, 3)],
  losses: [
    ['Zed', 3],
    ['Lux', 6],
    ['Orianna', 8],
    ['Teemo', 10, 'left'],
  ],
  captured: [['Syndra', 4]],
  played: ['Syndra', 'Annie'],
})
await addRun({
  name: 'Oups',
  userId: tom.id,
  groupId,
  start: 8 * 24,
  end: 28,
  games: 8,
  wins: 3,
  team: [],
  losses: [
    ['Jinx', 2],
    ['Ashe', 4],
    ['Garen', 5],
    ['Vi', 7],
    ['Yasuo', 8],
  ],
  played: ['Yasuo', 'Vi'],
})

await addChallenges(
  prisma,
  {
    Léo: leo,
    Mira: mira,
    Sacha: sacha,
    Noé: noe,
    Inès: ines,
    Tom: tom,
    Jade: jade,
    Eliott: eliott,
  },
  id,
  await createTftSet()(),
)

console.log(`Prêt :
  Nuzlol  http://localhost:4390/api/auth/dev
  Elorace http://localhost:4391/api/auth/dev`)
await prisma.$disconnect()

// Usage : npm run demo. Recrée les joueurs, le groupe et les runs de démonstration.
import { createChampions } from '@zychid/riot/champions'

import type { Prisma } from '../src/generated/client'
import type { Fallen, Member, RunEvent } from '../src/main/domain/nuzlol/engine'
import { createPrisma } from '../src/main/infra/orm/prisma'
import { DEMO_SUBJECT } from '../src/main/interfaces/http/auth.routes'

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
  losses?: Loss[]
  /** Champion et partie où il a été capturé. */
  captured?: [string, number][]
  /** Champions joués aux parties gagnées, du plus récent au plus ancien. */
  played: string[]
}

/** Fabrique un historique cohérent avec l'équipe et les morts données. */
function gamesOf(run: DemoRun) {
  const losses = run.losses ?? []
  const last = run.lastGame ?? run.end ?? 1
  return Array.from({ length: run.games }, (_, index) => {
    const number = run.games - index
    const died = losses.find(([, game, cause]) => game === number && !cause)
    const left = losses.find(([, game, cause]) => game === number && cause)
    const captured = run.captured?.find(([, game]) => game === number)
    const played = died?.[0] ?? run.played[index % run.played.length] ?? 'Ahri'
    const events: RunEvent[] = [
      ...(left ? [{ type: 'left' as const, championId: id(left[0]) }] : []),
      ...(died ? [{ type: 'died' as const, championId: id(died[0]) }] : []),
      ...(captured
        ? [{ type: 'captured' as const, championId: id(captured[0]) }]
        : []),
      ...(died && run.end && index === 0 ? [{ type: 'over' as const }] : []),
    ]
    return {
      matchId: `DEMO_${number}`,
      number,
      championId: id(played),
      win: !died,
      remake: false,
      kills: died ? 2 : 4 + ((number * 3) % 8),
      deaths: died ? 7 : 1 + (number % 5),
      assists: 4 + ((number * 5) % 14),
      duration: 60 * (24 + ((number * 7) % 15)),
      endedAt: before(last + index * 1.3 + Math.floor(index / 3) * 16),
      events: json(events),
    }
  })
}

async function addRun(run: DemoRun) {
  const state = {
    team: run.team,
    fallen: fallenOf(run.losses ?? []),
    games: run.games,
    wins: run.wins,
    captures: run.captured?.length ?? 0,
  }
  await prisma.run.create({
    data: {
      name: run.name,
      userId: run.userId,
      groupId: run.groupId,
      isPublic: run.isPublic ?? true,
      queues: [420],
      captureOn: 'kills',
      starters: run.team.slice(0, 5).map((one) => one.championId),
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
    ['Lux', 3],
    ['Ahri', 5],
  ],
  played: ['Ahri', 'Ahri', 'Lux', 'Lux', 'Lux', 'Yasuo', 'Garen', 'Garen'],
})
await addRun({
  name: 'Sans filet',
  userId: leo.id,
  isPublic: false,
  start: 4 * 24,
  lastGame: 20,
  games: 4,
  wins: 3,
  team: [
    member('Leona', 6),
    member('Ashe', 7),
    member('Sona', 8, 4),
    member('Braum', 9),
    member('Zyra', 10),
  ],
  losses: [['Vi', 4]],
  captured: [['Zyra', 2]],
  played: ['Sona', 'Ashe', 'Leona'],
})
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
    member('Braum', 10, 4),
  ],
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

console.log('Prêt : ouvre http://localhost:4390/api/auth/dev')
await prisma.$disconnect()

// Usage : npm run demo. Recrée les joueurs, les groupes, les runs et les défis de démonstration.
import { createChampions } from '@zychid/riot/champions'
import { createTftSet } from '@zychid/riot/tft'

import type { User } from '../src/generated/client'
import { createPrisma } from '../src/main/infra/orm/prisma'
import { DEMO_SUBJECT } from '../src/main/interfaces/http/auth.routes'
import { addChallenges } from './demo-elorace'
import { addRuns } from './demo-nuzlol'
import { addProfiles } from './demo-profiles'
import { addTeamChallenges } from './demo-teams'
import { DAY } from './demo-tools'

if (process.env.DEV_LOGIN !== 'true') {
  throw new Error('Réservé au développement : mets DEV_LOGIN=true dans .env')
}

/** Pseudos inventés, avec l'icône de profil et les comptes Riot de chacun. */
const PLAYERS: [name: string, icon: number | null, ...riotIds: string[]][] = [
  ['Zelkyn', null, 'Zelkyn Nexus#2604', 'Zelkyn du soir#1234'],
  ['Nyxelle', 7, 'Nyxelle#ZYRA'],
  ['Torvak', 9, 'Torvak#4521'],
  ['Soraline', 23, 'Soraline#0312'],
  ['Kaelvyr', 28, 'Kaelvyr#MID'],
  ['Pikalune', null, 'Pikalune#7777'],
  ['Oxalys', 18, 'Oxalys#SUPP'],
  ['Brumeval', null, 'Brumeval#8806'],
  ['Tanukiro', 26, 'Tanukiro#ADC', 'TanukiSmurf#0002'],
  ['JungleDiff42', 11, 'JungleDiff42#GANK'],
  ['Drakhen', 20, 'Drakhen#1907'],
  // Le pseudo le plus long que le site accepte.
  ['Zephyrion le Vif', 14, 'Zephyrion le Vif#VENT'],
  ['MidOuAfk', null, 'MidOuAfk#5050'],
  ['Wardeur Fou', 3, 'Wardeur Fou#PINK'],
  // Inscrite sans aucun compte Riot.
  ['Vesperine', 16],
]

const prisma = createPrisma(process.env.DATABASE_URL ?? '')
const { version, champions } = await createChampions()()

await prisma.user.deleteMany({
  where: { identities: { some: { subject: { startsWith: 'demo-' } } } },
})
await prisma.soulLink.deleteMany({ where: { runs: { none: {} } } })
await prisma.lolMatch.deleteMany({ where: { id: { startsWith: 'DEMO_' } } })

const users = new Map<string, User>()
const accounts = new Map<string, string>()
for (const [displayName, icon, ...riotIds] of PLAYERS) {
  const { accounts: created, ...user } = await prisma.user.create({
    data: {
      displayName,
      avatarUrl:
        icon === null
          ? null
          : `https://ddragon.leagueoflegends.com/cdn/${version}/img/profileicon/${icon}.png`,
      identities: {
        create: {
          provider: 'discord',
          subject:
            displayName === 'Zelkyn' ? DEMO_SUBJECT : `demo-${displayName}`,
        },
      },
      accounts: {
        create: riotIds.map((riotId, index) => {
          const [gameName = '', tagLine = ''] = riotId.split('#')
          return {
            puuid: `demo-${riotId}`,
            gameName,
            tagLine,
            region: index === 0 ? 'euw1' : 'eun1',
          }
        }),
      },
    },
    include: { accounts: true },
  })
  users.set(displayName, user)
  for (const { gameName, id } of created) {
    accounts.set(gameName, id)
  }
}

const get = <T>(items: Map<string, T>, name: string) => {
  const found = items.get(name)
  if (found === undefined) {
    throw new Error(`Inconnu dans la démonstration : ${name}`)
  }
  return found
}
const userOf = (name: string) => get(users, name)

const groups: Record<string, string> = {}
const addGroup = async (
  name: string,
  inviteCode: string,
  /** L'organisateur en premier. */
  members: string[],
  { isPrivate = true, isExpired = false } = {},
) => {
  const { id } = await prisma.group.create({
    data: {
      name,
      isPrivate,
      inviteCode,
      inviteExpiresAt: new Date(Date.now() + (isExpired ? -1 : 30) * DAY),
      ownerId: userOf(members[0] ?? '').id,
      members: {
        create: members.map((one) => ({ userId: userOf(one).id })),
      },
    },
  })
  groups[name] = id
}
await addGroup('Les copains', 'demo-copains', [
  'Zelkyn',
  'Nyxelle',
  'Torvak',
  'Soraline',
  'Kaelvyr',
  'Pikalune',
  'Oxalys',
  // Pas encore de run.
  'Brumeval',
])
await addGroup(
  'La Faille du jeudi',
  'demo-jeudi',
  ['Tanukiro', 'Zelkyn', 'JungleDiff42', 'Drakhen'],
  { isPrivate: false },
)
await addGroup('Duo du dimanche', 'demo-duo', ['Zelkyn'])
// Zelkyn n'en fait pas partie : pour essayer les deux pages d'invitation.
await addGroup('Les insomniaques', 'demo-rejoindre', [
  'MidOuAfk',
  'Wardeur Fou',
  'Vesperine',
])
await addGroup('Les anciens', 'demo-expire', ['Drakhen', 'MidOuAfk'], {
  isExpired: true,
})

const championId = (key: string) => {
  const found = champions.find((champion) => champion.key === key)
  if (!found) {
    throw new Error(`Champion inconnu : ${key}`)
  }
  return found.id
}

await addRuns(prisma, userOf, groups, champions)
await addChallenges(
  prisma,
  userOf,
  (name) => get(accounts, name),
  championId,
  await createTftSet()(),
)
await addTeamChallenges(prisma, userOf, (name) => get(accounts, name))
await addProfiles(prisma, accounts, championId)

// Sans identifiants Twitch, le serveur invente les lives de ces chaînes ; celle de Zelkyn est hors ligne.
await prisma.twitchChannel.createMany({
  data: [
    ['Zelkyn', 'demo-zelkyn', 'zelkyn_tilt'],
    ['Nyxelle', 'demo-nyxelle', 'nyxelle_joue'],
    ['Kaelvyr', 'demo-kaelvyr', 'kaelvyr'],
    ['Torvak', 'demo-torvak', 'torvak_gg'],
    ['Soraline', 'demo-soraline', 'soraline'],
  ].map(([name = '', id = '', login = '']) => ({
    id,
    login,
    userId: userOf(name).id,
  })),
})

console.log(`Prêt :
  Nuzlol  http://localhost:4390/api/auth/dev
  Elorace http://localhost:4391/api/auth/dev

Invitations à essayer, valides puis expirées :
  Nuzlol  /i/demo-rejoindre        /i/demo-expire
  Elorace /i/demo-bronzes-debout   /i/demo-course-d-automne`)
await prisma.$disconnect()

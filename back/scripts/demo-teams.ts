import type { Emblem, User } from '../src/generated/client'
import type { PrismaClient } from '../src/main/infra/orm/prisma'
import { DAY, HOUR, MINUTE } from './demo-tools'

interface DemoTeam {
  name: string
  emblem: Emblem
  members: string[]
  /** Parti il y a tant de jours. */
  gone?: { name: string; days: number }
}

interface DemoChallenge {
  name: string
  code: string
  teams: DemoTeam[]
  size: number
  startsAt: Date
  endsAt: Date
  rankBy: 'final' | 'progress'
  game?: 'lol' | 'tft'
  maxGames?: number
  /** Inscrits que personne n'a encore placés. */
  alone?: string[]
}

/** Les défis en équipes, avec les parties déjà créées pour les défis en solo. */
export async function addTeamChallenges(
  prisma: PrismaClient,
  userOf: (name: string) => User,
  accountOf: (gameName: string) => string,
) {
  const now = Date.now()
  const dayAt = (days: number, hour = 0) => {
    const date = new Date(now + days * DAY)
    date.setHours(hour, 0, 0, 0)
    return date
  }

  const add = async (demo: DemoChallenge) => {
    const { id } = await prisma.challenge.create({
      data: {
        name: demo.name,
        game: demo.game ?? 'lol',
        startsAt: demo.startsAt,
        endsAt: demo.endsAt,
        maxGames: demo.maxGames ?? 100,
        rankBy: demo.rankBy,
        teamSize: demo.size,
        isPublic: true,
        inviteCode: `demo-${demo.code}`,
        inviteExpiresAt: new Date(now + 30 * DAY),
        ownerId: userOf('Zelkyn').id,
        readAt: new Date(now - 2 * MINUTE),
        triedAt: new Date(now - 2 * MINUTE),
        // Fermé pour que le serveur ne cherche pas ces faux comptes chez Riot.
        closedAt: new Date(),
      },
    })
    const joinedAt = Math.min(demo.startsAt.getTime(), now) - DAY
    let rank = 0
    const enter = async (name: string, teamId: string | null) => {
      // Un seul compte par joueur en équipe.
      const accountId = accountOf(name === 'Zelkyn' ? 'Zelkyn Nexus' : name)
      rank += 1
      await prisma.participant.create({
        data: {
          challengeId: id,
          userId: userOf(name).id,
          teamId,
          joinedAt: new Date(joinedAt + rank * MINUTE),
          accounts: { create: { accountId } },
        },
      })
    }
    for (const [order, { name, emblem, members, gone }] of [
      ...demo.teams.entries(),
    ]) {
      const team = await prisma.team.create({
        data: {
          challengeId: id,
          name,
          emblem,
          order,
          departures: gone && {
            create: {
              userId: userOf(gone.name).id,
              at: new Date(now - gone.days * DAY),
            },
          },
        },
      })
      for (const member of members) {
        await enter(member, team.id)
      }
    }
    for (const name of demo.alone ?? []) {
      await enter(name, null)
    }
  }

  const start = dayAt(-22)
  await add({
    name: 'La bagarre des équipes',
    code: 'equipes',
    size: 2,
    startsAt: start,
    endsAt: dayAt(5, 23),
    rankBy: 'progress',
    teams: [
      {
        name: 'Les Hardstuck',
        emblem: 'hourglass',
        members: ['Zelkyn', 'Oxalys'],
      },
      { name: 'Rang 5', emblem: 'checker', members: ['Kaelvyr', 'Soraline'] },
      { name: 'Full tilt', emblem: 'bolt', members: ['Nyxelle', 'Brumeval'] },
      { name: 'Bot diff', emblem: 'ring', members: ['Torvak', 'Pikalune'] },
    ],
  })
  await add({
    name: 'Rang moyen, à trois contre deux',
    code: 'rang-moyen',
    size: 3,
    startsAt: start,
    endsAt: dayAt(8, 23),
    rankBy: 'final',
    teams: [
      {
        name: 'Les Hardstuck',
        emblem: 'hourglass',
        members: ['Zelkyn', 'Pikalune'],
      },
      {
        name: 'Les Remplaçants',
        emblem: 'cross',
        members: ['Kaelvyr', 'Soraline', 'Oxalys'],
        gone: { name: 'Torvak', days: 6 },
      },
      { name: 'Full tilt', emblem: 'bolt', members: ['Nyxelle', 'Brumeval'] },
    ],
  })
  await add({
    name: 'Relais d’automne',
    code: 'relais',
    size: 2,
    startsAt: dayAt(-75),
    endsAt: new Date(dayAt(-48).getTime() + HOUR),
    rankBy: 'progress',
    teams: [
      {
        name: 'Les Hardstuck',
        emblem: 'hourglass',
        members: ['Zelkyn', 'Torvak'],
      },
      {
        name: 'Marée basse',
        emblem: 'waves',
        members: ['Nyxelle', 'Pikalune'],
      },
    ],
  })
  await add({
    name: 'Équipes TFT',
    code: 'equipes-tft',
    game: 'tft',
    size: 4,
    maxGames: 60,
    startsAt: start,
    endsAt: dayAt(6, 23),
    rankBy: 'progress',
    teams: [
      {
        name: 'Les Étoilés',
        emblem: 'star',
        members: ['Zelkyn', 'Kaelvyr', 'Pikalune', 'Oxalys'],
      },
      {
        name: 'After à 3 h',
        emblem: 'sunset',
        members: ['Nyxelle', 'Torvak', 'Soraline', 'Brumeval'],
      },
    ],
  })
  await add({
    name: 'Janvier en équipes',
    code: 'janvier',
    size: 3,
    startsAt: dayAt(3, 18),
    endsAt: dayAt(31, 23),
    rankBy: 'final',
    teams: [
      {
        name: 'Les Hardstuck',
        emblem: 'hourglass',
        members: ['Zelkyn', 'Oxalys', 'Nyxelle'],
      },
      { name: 'Rang 5', emblem: 'checker', members: ['Kaelvyr', 'Soraline'] },
      { name: 'Bot diff', emblem: 'ring', members: ['Pikalune'] },
    ],
    alone: ['Torvak'],
  })
  // Assez d'équipes pour que les lignes se serrent.
  await add({
    name: 'La ligue des sept',
    code: 'ligue',
    size: 2,
    startsAt: start,
    endsAt: dayAt(14, 23),
    rankBy: 'progress',
    teams: [
      { name: 'Les Hardstuck', emblem: 'hourglass', members: ['Zelkyn'] },
      {
        name: 'Rang 5',
        emblem: 'checker',
        members: ['Kaelvyr', 'Soraline'],
      },
      { name: 'Full tilt', emblem: 'bolt', members: ['Nyxelle', 'Tanukiro'] },
      { name: 'Bot diff', emblem: 'ring', members: ['Torvak', 'Pikalune'] },
      {
        name: 'Les Remplaçants',
        emblem: 'cross',
        members: ['Oxalys', 'JungleDiff42'],
      },
      {
        name: 'Marée basse',
        emblem: 'waves',
        members: ['Drakhen', 'Wardeur Fou'],
      },
      {
        name: 'Les Étoilés',
        emblem: 'star',
        members: ['Zephyrion le Vif', 'MidOuAfk'],
      },
    ],
  })
}

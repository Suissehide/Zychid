import type { TftSet } from '@zychid/riot/tft'

import type { User } from '../src/generated/client'
import { DEMO_BROKEN, DEMO_WEBHOOK } from '../src/main/infra/discord/demo'
import type { PrismaClient } from '../src/main/infra/orm/prisma'
import { addTftGames } from './demo-tft'
import {
  createDraw,
  DAY,
  HOUR,
  MINUTE,
  momentOf,
  rankOf,
  resultsOf,
  type Span,
} from './demo-tools'

const LOSS_LP = 16

interface Season {
  /** Points au départ (Or IV = 1200) ; vide tant que le joueur n'est pas classé. */
  start: number | null
  gain: number
  wins: number
  losses: number
  /** Victoires ou défaites d'affilée à la fin. */
  streak: number
  champions: string[]
  /** Heure des premières parties de la journée. */
  hour: number
}

type Game = ReturnType<typeof gamesOf>[number]

function gamesOf(
  season: Season,
  name: string,
  { from, to }: Span,
  id: (key: string) => number,
) {
  const draw = createDraw(
    name.length * 7919 + season.wins * 104_729 + (from % 7),
  )
  const results = resultsOf(season, draw)
  const winLp = (season.gain + LOSS_LP * season.losses) / season.wins
  let sum = 0
  return results.map((win, index) => {
    const { minutes, endedAt } = momentOf(
      season.hour,
      index,
      results.length,
      { from, to },
      draw,
    )
    sum += win ? winLp : -LOSS_LP
    const best = season.champions[0] ?? 'Ahri'
    const other = season.champions[Math.floor(draw() * season.champions.length)]
    return {
      points: season.start === null ? null : season.start + Math.round(sum),
      matchId: `DEMO_${name}_${from}_${index}`,
      championId: id(draw() < 0.4 ? best : (other ?? best)),
      win,
      remake: false,
      kills: Math.floor(draw() * (win ? 13 : 7)),
      deaths: Math.floor(draw() * (win ? 6 : 11)) + 1,
      assists: Math.floor(draw() * 16),
      cs: Math.floor(minutes * (4.5 + draw() * 3.5)),
      vision: Math.floor(minutes * (0.5 + draw())),
      duration: minutes * 60,
      teamId: draw() < 0.5 ? 100 : 200,
      startedAt: new Date(endedAt - minutes * MINUTE),
      endedAt: new Date(endedAt),
    }
  })
}

/** Quelques parties l'un contre l'autre : même match, résultat inverse. */
function meet(mine: Game[], theirs: Game[], count: number) {
  let left = count
  for (const game of theirs) {
    const [near] = [...mine].sort(
      (a, b) =>
        Math.abs(a.endedAt.getTime() - game.endedAt.getTime()) -
        Math.abs(b.endedAt.getTime() - game.endedAt.getTime()),
    )
    if (left > 0 && near && near.win !== game.win) {
      const { matchId, duration, startedAt, endedAt } = game
      Object.assign(near, { matchId, duration, startedAt, endedAt })
      near.teamId = 300 - game.teamId
      left -= 1
    }
  }
}

const season = (
  start: number | null,
  gain: number,
  [wins, losses, streak]: [number, number, number],
  champions: string,
  hour: number,
): Season => ({
  start,
  gain,
  wins,
  losses,
  streak,
  champions: champions.split(' '),
  hour,
})

/** Par compte Riot. Du Fer au Challenger, avec deux égalités : Oxalys et MidOuAfk au rang, Oxalys et Wardeur Fou en tout. */
const CURRENT: Record<string, Season> = {
  Nyxelle: season(1152, 412, [31, 22, 4], 'Zyra Lux Morgana Sona', 20),
  'Zelkyn Nexus': season(1125, 355, [40, 35, 1], 'Garen Yasuo Ahri Lux', 19),
  Torvak: season(1131, 290, [28, 24, -1], 'Jinx Ashe Vi', 21),
  Kaelvyr: season(935, 240, [50, 50, 1], 'Yasuo Thresh Leona', 14),
  Soraline: season(855, 185, [22, 19, 2], 'Ahri Lux Soraka', 0),
  'Zelkyn du soir': season(745, 105, [18, 12, 2], 'Lux Ahri', 23),
  Pikalune: season(710, 139, [30, 31, -5], 'Teemo Yasuo Annie', 17),
  Oxalys: season(665, 90, [14, 12, 1], 'Leona Soraka Braum', 13),
  MidOuAfk: season(575, 180, [24, 22, -1], 'Zed Syndra Katarina', 22),
  'Wardeur Fou': season(190, 90, [14, 12, 3], 'Thresh Braum Nautilus', 18),
  Brumeval: season(null, 0, [2, 1, 1], 'Teemo Garen', 18),
  JungleDiff42: season(1390, 0, [0, 0, 0], 'LeeSin', 20),
  Tanukiro: season(2130, -85, [33, 41, -6], 'Kaisa Ezreal Caitlyn', 22),
  Drakhen: season(2690, 270, [44, 33, 7], 'Aatrox Darius Camille', 21),
  'Zephyrion le Vif': season(3620, 310, [58, 41, 2], 'LeeSin Viego Graves', 15),
}
/** Zelkyn gagne. */
const AUTUMN: Record<string, Season> = {
  'Zelkyn Nexus': season(905, 298, [36, 29, 3], 'Garen Ahri Yasuo', 19),
  Nyxelle: season(960, 192, [24, 21, -1], 'Zyra Lux Sona', 20),
  Torvak: season(1010, 71, [19, 18, -2], 'Jinx Vi', 21),
  Pikalune: season(702, -36, [12, 15, 1], 'Teemo Annie', 17),
}
/** Deux vainqueurs à égalité parfaite, Zelkyn finit troisième. */
const SUMMER: Record<string, Season> = {
  Kaelvyr: season(720, 210, [22, 18, 2], 'Yasuo Yone', 14),
  Soraline: season(640, 210, [22, 18, -1], 'Ahri Lux', 21),
  'Zelkyn Nexus': season(790, 115, [25, 23, -3], 'Garen Lux', 19),
  Brumeval: season(410, -60, [9, 14, -4], 'Teemo', 18),
}

/** Les défis de démonstration, vus par le premier joueur. */
export async function addChallenges(
  prisma: PrismaClient,
  userOf: (name: string) => User,
  accountOf: (gameName: string) => string,
  id: (key: string) => number,
  tftSet: TftSet,
) {
  const now = Date.now()
  const dayAt = (days: number, hour = 0) => {
    const date = new Date(now + days * DAY)
    date.setHours(hour, 0, 0, 0)
    return date
  }
  const current = { from: dayAt(-22).getTime(), to: now - 12 * MINUTE }
  const past = { from: dayAt(-75).getTime(), to: dayAt(-48).getTime() }
  const older = { from: dayAt(-140).getTime(), to: dayAt(-119).getTime() }

  for (const [all, span] of [
    [SUMMER, older],
    [AUTUMN, past],
    [CURRENT, current],
  ] as const) {
    const played = Object.entries(all).map(([name, one]) => ({
      name,
      start: one.start,
      games: gamesOf(one, name, span, id),
    }))
    const gamesBy = (name: string) =>
      played.find((one) => one.name === name)?.games ?? []
    meet(gamesBy('Zelkyn Nexus'), gamesBy('Nyxelle'), 5)
    meet(gamesBy('Zephyrion le Vif'), gamesBy('Drakhen'), 4)
    for (const { name, start, games } of played) {
      const accountId = accountOf(name)
      const last = games.length ? (games.at(-1)?.points ?? null) : start
      const none = { tier: null, division: null, leaguePoints: null }
      const reading = (at: number, points: number | null) => ({
        accountId,
        at: new Date(at),
        ...(points === null ? none : rankOf(points)),
      })
      await prisma.rankedGame.createMany({
        data: games.map(({ points: _, ...game }) => ({ accountId, ...game })),
      })
      await prisma.rankReading.createMany({
        data: [
          reading(span.from - DAY, start),
          ...games.map(({ endedAt, points }) =>
            reading(endedAt.getTime() + 3 * MINUTE, points),
          ),
          reading(span.to + 10 * MINUTE, last),
        ],
      })
      await prisma.riotAccount.update({
        where: { id: accountId },
        data: last === null ? none : rankOf(last),
      })
    }
  }

  await addTftGames(prisma, accountOf, tftSet, { current, past })

  const add = (
    name: string,
    inviteCode: string,
    /** L'organisateur en premier. */
    names: string[],
    startsAt: Date,
    endsAt: Date,
    more: {
      game?: 'lol' | 'tft'
      rankBy?: 'final' | 'progress'
      isPublic?: boolean
      maxGames?: number
      favourite?: boolean
      readFailed?: boolean
      /** L'organisateur regarde sans jouer. */
      isReferee?: boolean
      /** Comptes engagés, quand ce n'est pas seulement le principal. */
      accounts?: Record<string, string[]>
    } = {},
  ) =>
    prisma.challenge.create({
      data: {
        name,
        game: more.game ?? 'lol',
        startsAt,
        endsAt,
        maxGames: more.maxGames ?? 100,
        rankBy: more.rankBy ?? 'final',
        isPublic: more.isPublic ?? true,
        inviteCode: `demo-${inviteCode}`,
        inviteExpiresAt: new Date(now + 30 * DAY),
        ownerId: userOf(names[0] ?? '').id,
        readAt: new Date(now - (more.readFailed ? 5 * HOUR : 2 * MINUTE)),
        triedAt: new Date(now - 2 * MINUTE),
        readFailed: more.readFailed ?? false,
        // Fermé pour que le serveur ne cherche pas ces faux comptes chez Riot.
        closedAt: new Date(),
        favourites: more.favourite
          ? { create: { userId: userOf('Zelkyn').id } }
          : undefined,
        participants: {
          create: names.slice(more.isReferee ? 1 : 0).map((one, index) => ({
            userId: userOf(one).id,
            joinedAt: new Date(
              Math.min(startsAt.getTime(), now) - DAY + index * MINUTE,
            ),
            accounts: {
              create: (
                more.accounts?.[one] ?? [
                  one === 'Zelkyn' ? 'Zelkyn Nexus' : one,
                ]
              ).map((account) => ({ accountId: accountOf(account) })),
            },
          })),
        },
      },
    })
  const start = new Date(current.from)
  const everyone = [
    'Zelkyn',
    'Nyxelle',
    'Torvak',
    'Kaelvyr',
    'Soraline',
    'Pikalune',
    'Oxalys',
    'Brumeval',
    'MidOuAfk',
    'JungleDiff42',
    'Vesperine',
  ]

  // En cours.
  const race = await add(
    'La grande course',
    'grande-course',
    everyone,
    start,
    dayAt(6, 23),
    {
      favourite: true,
      // Vesperine a retiré son compte Riot depuis son inscription.
      accounts: { Zelkyn: ['Zelkyn Nexus', 'Zelkyn du soir'], Vesperine: [] },
    },
  )
  const duel = await add(
    'Duel sans pitié',
    'duel',
    ['Kaelvyr', 'Zelkyn'],
    start,
    dayAt(9, 23),
    { rankBy: 'progress', isPublic: false, maxGames: 200 },
  )
  await add(
    'Sprint de 25 parties',
    'sprint',
    ['Zelkyn', 'Torvak', 'Nyxelle', 'Pikalune', 'Oxalys'],
    dayAt(-12),
    dayAt(2, 20),
    // Riot n'a pas répondu à la dernière lecture.
    { rankBy: 'progress', maxGames: 25, readFailed: true },
  )
  const newcomers = await add(
    'Le tournoi des petits nouveaux !',
    'arbitre',
    ['Zelkyn', 'Brumeval', 'Wardeur Fou', 'Oxalys'],
    start,
    dayAt(15, 23),
    { isPublic: false, isReferee: true },
  )
  // Zelkyn les suit sans y jouer.
  await add(
    'Coup d’envoi',
    'coup-d-envoi',
    ['Torvak', 'Soraline', 'MidOuAfk'],
    new Date(now - 5 * MINUTE),
    dayAt(28, 23),
    { favourite: true },
  )
  const bronzes = await add(
    'Les bronzes debout',
    'bronzes-debout',
    ['Pikalune', 'Oxalys', 'Wardeur Fou', 'MidOuAfk', 'Brumeval'],
    start,
    dayAt(12, 23),
    { rankBy: 'progress', favourite: true },
  )
  await add(
    'Objectif Challenger',
    'challenger',
    ['Zephyrion le Vif', 'Drakhen', 'Tanukiro'],
    start,
    dayAt(20, 23),
    { favourite: true, maxGames: 300 },
  )

  // À venir.
  const revenge = await add(
    'La revanche',
    'revanche',
    ['Zelkyn', 'Nyxelle', 'Kaelvyr'],
    dayAt(4, 18),
    dayAt(32),
    { isPublic: false },
  )
  await add(
    'Qui me suit ?',
    'qui-me-suit',
    ['Zelkyn'],
    dayAt(9, 20),
    dayAt(23),
    {
      rankBy: 'progress',
      maxGames: 50,
    },
  )

  // Terminés.
  await add(
    'Course d’automne',
    'course-d-automne',
    ['Nyxelle', 'Zelkyn', 'Torvak', 'Pikalune'],
    new Date(past.from),
    new Date(past.to + HOUR),
  )
  await add(
    'La montée de l’été',
    'ete',
    ['Kaelvyr', 'Zelkyn', 'Soraline', 'Brumeval'],
    new Date(older.from),
    new Date(older.to + HOUR),
    { rankBy: 'progress' },
  )

  // TFT.
  await add(
    'Petits stratèges',
    'strateges',
    everyone.slice(0, 8),
    start,
    dayAt(6, 23),
    { game: 'tft', maxGames: 60 },
  )
  await add(
    'La table des grands',
    'table-des-grands',
    ['Tanukiro', 'Drakhen', 'Nyxelle', 'Zelkyn'],
    start,
    dayAt(10, 23),
    { game: 'tft', rankBy: 'progress', isPublic: false, maxGames: 200 },
  )
  await add(
    'Top 4 ou rien',
    'top-4',
    ['Soraline', 'Zelkyn', 'Oxalys'],
    dayAt(7, 19),
    dayAt(35),
    { game: 'tft', maxGames: 80 },
  )
  // Un nouveau set est sorti au milieu.
  await add(
    'Entre deux sets',
    'deux-sets',
    ['Zelkyn', 'Kaelvyr', 'Soraline'],
    new Date(past.from),
    new Date(past.to + HOUR),
    { game: 'tft', maxGames: 60 },
  )

  // Des invitations par pseudo, reçues puis envoyées par Zelkyn.
  const spring = await add(
    'Reset de printemps',
    'printemps',
    ['Nyxelle', 'Torvak', 'Soraline', 'Oxalys', 'Brumeval'],
    dayAt(12, 18),
    dayAt(42),
  )
  const thursday = await add(
    'TFT du jeudi',
    'tft-du-jeudi',
    ['Tanukiro', 'Drakhen', 'MidOuAfk'],
    dayAt(5, 20),
    dayAt(29),
    { game: 'tft', maxGames: 50, isPublic: false },
  )
  const invite = (
    { id }: { id: string },
    from: string,
    to: string,
    hoursAgo: number,
    status: 'pending' | 'declined' = 'pending',
  ) =>
    prisma.invitation.create({
      data: {
        challengeId: id,
        senderId: userOf(from).id,
        userId: userOf(to).id,
        sentAt: new Date(now - hoursAgo * HOUR),
        status,
      },
    })
  await invite(spring, 'Nyxelle', 'Zelkyn', 2)
  await invite(thursday, 'Tanukiro', 'Zelkyn', 26)
  // Un défi déjà commencé.
  await invite(bronzes, 'Pikalune', 'Zelkyn', 74)
  await invite(revenge, 'Zelkyn', 'Torvak', 2)
  await invite(revenge, 'Zelkyn', 'Kaelvyr', 28)
  await invite(revenge, 'Zelkyn', 'Oxalys', 30, 'declined')
  await prisma.user.update({
    where: { id: userOf('Wardeur Fou').id },
    data: { invitesFrom: 'nobody' },
  })
  await prisma.block.create({
    data: {
      userId: userOf('Zelkyn').id,
      blockedId: userOf('JungleDiff42').id,
    },
  })

  // Des salons Discord : relié par Zelkyn, cassé, puis réglé par un autre.
  for (const [{ id }, name, from, webhook] of [
    [race, 'ranked', 'Zelkyn', `${DEMO_WEBHOOK}course`],
    [newcomers, 'petits-nouveaux', 'Zelkyn', DEMO_BROKEN],
    [duel, 'duel-du-siècle', 'Kaelvyr', `${DEMO_WEBHOOK}duel`],
  ] as const) {
    await prisma.discordChannel.create({
      data: {
        challengeId: id,
        webhook,
        name,
        origin: 'https://elorace.localhost',
        timeZone: 'Europe/Paris',
        linkedById: userOf(from).id,
        linkedAt: new Date(now - 6 * DAY),
        failedAt: webhook === DEMO_BROKEN ? new Date(now - HOUR) : null,
        events: ['start', 'lastDay', 'leader', 'result'],
      },
    })
  }

  // Ce que Zelkyn a raté : assez pour que la fin de la liste soit repliée.
  const news = (
    { id }: { id: string },
    kind: 'passed' | 'lead' | 'accepted' | 'declined',
    from: string,
    hoursAgo: number,
    more: { place?: number; gap?: number; isBack?: boolean } = {},
  ) =>
    prisma.news.create({
      data: {
        userId: userOf('Zelkyn').id,
        challengeId: id,
        kind,
        aboutId: userOf(from).id,
        at: new Date(now - hoursAgo * HOUR),
        ...more,
      },
    })
  await news(race, 'passed', 'Kaelvyr', 2, { place: 2 })
  await news(race, 'lead', 'Nyxelle', 25, { gap: 84, isBack: true })
  await news(revenge, 'accepted', 'Nyxelle', 27)
  await news(revenge, 'declined', 'Oxalys', 30)
  await news(duel, 'passed', 'Kaelvyr', 50, { place: 1 })
  await news(revenge, 'accepted', 'Kaelvyr', 52)
}

import type { Champions } from '@zychid/riot/champions'

import type { Challenge, Locale } from '../../generated/client'
import type { PrismaClient } from '../infra/orm/prisma'
import { rankName, signed } from './discord/texts'
import { loadUnits, type Unit } from './elorace/units'
import { challengeInclude } from './elorace/views'
import { groupRuns, RUN_INCLUDE, toRunCard } from './nuzlol/views'

/** Ce que Discord ou WhatsApp montre sous un lien partagé. */
export interface Preview {
  locale: Locale
  title: string
  text: string
  /** Le champion à l'affiche ; sinon, l'image du site. */
  championId?: number | null
}

interface Dates {
  game: string
  from: string
  to: string
}

const s = (count: number) => (count > 1 ? 's' : '')
const sEn = (count: number) => (count === 1 ? '' : 's')

const fr = {
  nuzlol: 'Le Nuzlocke sur League of Legends.',
  elorace: 'La course au climb entre amis, sur League of Legends et TFT.',
  game: { lol: 'LoL', tft: 'TFT' },
  first: (name: string, score: string) =>
    `1re place : ${name}${score && `, ${score}`}.`,
  second: (name: string) => `Juste derrière : ${name}.`,
  winner: (name: string, score: string) =>
    `GG ${name}${score && `, ${score}`}.`,
  soon: ({ game, from, to }: Dates) => `Défi ${game}, du ${from} au ${to}.`,
  until: ({ game, to }: Dates) => `Défi ${game} en cours, jusqu’au ${to}.`,
  done: ({ game, to }: Dates) => `Défi ${game} fini le ${to}.`,
  players: (count: number) => `${count} joueur${s(count)}.`,
  teams: (count: number) => `${count} équipe${s(count)}.`,
  invite: (owner: string, name: string) => `${owner} t’invite : ${name}`,
  join: 'Viens avec ton compte Riot.',
  joinGroup: 'Chacun son run, un seul classement.',
  expired: 'Cette invitation a expiré',
  ask: 'Demande un nouveau lien à la personne qui te l’a envoyé.',
  run: (player: string, isOver: boolean) =>
    isOver ? `Run de ${player}, terminé.` : `Run de ${player}, en cours.`,
  score: (wins: number, captures: number) =>
    `${wins} victoire${s(wins)}, ${captures} capture${s(captures)}.`,
  alive: (count: number) => `${count} champion${s(count)} en vie.`,
  group: (owner: string) => `Groupe Nuzlol de ${owner}.`,
  leads: (player: string, wins: number) =>
    `${player} mène avec ${wins} victoire${s(wins)}.`,
}

const en: typeof fr = {
  nuzlol: 'The Nuzlocke on League of Legends.',
  elorace: 'The climbing race between friends, on League of Legends and TFT.',
  game: fr.game,
  first: (name, score) => `1st place: ${name}${score && `, ${score}`}.`,
  second: (name) => `Right behind: ${name}.`,
  winner: (name, score) => `GG ${name}${score && `, ${score}`}.`,
  soon: ({ game, from, to }) => `${game} challenge, ${from} to ${to}.`,
  until: ({ game, to }) => `${game} challenge, running until ${to}.`,
  done: ({ game, to }) => `${game} challenge, ended ${to}.`,
  players: (count) => `${count} player${sEn(count)}.`,
  teams: (count) => `${count} team${sEn(count)}.`,
  invite: (owner, name) => `${owner} invites you: ${name}`,
  join: 'Bring your Riot account.',
  joinGroup: 'One run each, one ranking.',
  expired: 'This invite has expired',
  ask: 'Ask whoever sent it for a new link.',
  run: (player, isOver) =>
    isOver ? `${player}’s run, over.` : `${player}’s run, still going.`,
  score: (wins, captures) =>
    `${wins} win${sEn(wins)}, ${captures} capture${sEn(captures)}.`,
  alive: (count) => `${count} champion${sEn(count)} alive.`,
  group: (owner) => `${owner}’s Nuzlol group.`,
  leads: (player, wins) => `${player} leads with ${wins} win${sEn(wins)}.`,
}

const TEXTS = { fr, en }

const datesOf = (
  locale: Locale,
  { game, startsAt, endsAt }: Challenge,
): Dates => {
  // L'aperçu est le même pour tous : il ne peut pas suivre l'heure du lecteur.
  const day = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Paris',
  })
  const write = (date: Date) =>
    locale === 'fr' ? day.format(date).replace(/^1 /, '1er ') : day.format(date)
  return {
    game: TEXTS[locale].game[game],
    from: write(startsAt),
    to: write(endsAt),
  }
}

const ownerOf = {
  owner: { select: { displayName: true, locale: true } },
}

async function challengePreview(
  prisma: PrismaClient,
  id: string,
): Promise<Preview | null> {
  const challenge = await prisma.challenge.findFirst({
    where: { id, isPublic: true },
    include: { ...challengeInclude(), ...ownerOf },
  })
  if (!challenge) {
    return null
  }
  const { locale } = challenge.owner
  const t = TEXTS[locale]
  const dates = datesOf(locale, challenge)
  const now = new Date()
  const units = await loadUnits(prisma, {
    ...challenge,
    owner: { ...challenge.owner, id: challenge.ownerId, avatarUrl: null },
  })
  const count =
    challenge.teamSize === null
      ? t.players(units.length)
      : t.teams(units.length)
  const title = challenge.name
  if (now < challenge.startsAt) {
    return { locale, title, text: `${t.soon(dates)} ${count}` }
  }
  const scoreOf = ({ rank, gain }: Unit) =>
    challenge.rankBy === 'final'
      ? rank && rankName(locale, rank)
      : gain !== null && `${signed(gain)} LP`
  // Au départ, tout le monde est premier sans avoir joué.
  const [first, second] = units.filter(
    ({ place, games }) => place !== null && games > 0,
  )
  const isOver = challenge.endsAt <= now
  return {
    locale,
    title,
    text: [
      first && (isOver ? t.winner : t.first)(first.name, scoreOf(first) || ''),
      second && !isOver && t.second(second.name),
      (isOver ? t.done : t.until)(dates),
      count,
    ]
      .filter(Boolean)
      .join(' '),
    championId: first?.championId,
  }
}

/** Le lien d'invitation donne déjà le nom du défi, même privé. */
async function invitePreview(
  prisma: PrismaClient,
  inviteCode: string,
): Promise<Preview | null> {
  const where = { inviteCode }
  const challenge = await prisma.challenge.findUnique({
    where,
    include: { ...ownerOf, _count: { select: { participants: true } } },
  })
  const group = challenge
    ? null
    : await prisma.group.findUnique({
        where,
        include: { ...ownerOf, _count: { select: { members: true } } },
      })
  const found = challenge ?? group
  if (!found) {
    return null
  }
  const { locale, displayName } = found.owner
  const t = TEXTS[locale]
  const now = new Date()
  if (found.inviteExpiresAt < now || (challenge && challenge.endsAt <= now)) {
    return { locale, title: t.expired, text: t.ask }
  }
  const title = t.invite(displayName, found.name)
  if (challenge) {
    const dates = t.soon(datesOf(locale, challenge))
    const players = t.players(challenge._count.participants)
    return { locale, title, text: `${dates} ${players} ${t.join}` }
  }
  const players = t.players(group?._count.members ?? 0)
  return { locale, title, text: `${players} ${t.joinGroup}` }
}

async function runPreview(
  prisma: PrismaClient,
  id: string,
): Promise<Preview | null> {
  const run = await prisma.run.findFirst({
    where: { id, isPublic: true },
    include: RUN_INCLUDE,
  })
  if (!run) {
    return null
  }
  const { locale } = await prisma.user.findUniqueOrThrow({
    where: { id: run.userId },
  })
  const t = TEXTS[locale]
  const { player, team, storage, fallen, wins, captures } = toRunCard(run)
  const isOver = run.endedAt !== null
  return {
    locale,
    title: run.name,
    text: [
      t.run(player.displayName, isOver),
      t.score(wins, captures),
      !isOver && t.alive(team.length + storage.length),
    ]
      .filter(Boolean)
      .join(' '),
    championId: (isOver ? fallen.at(-1) : team[0])?.championId,
  }
}

async function groupPreview(
  prisma: PrismaClient,
  id: string,
): Promise<Preview | null> {
  const group = await prisma.group.findFirst({
    where: { id, isPrivate: false },
    include: { ...ownerOf, _count: { select: { members: true } } },
  })
  if (!group) {
    return null
  }
  const { locale, displayName } = group.owner
  const t = TEXTS[locale]
  const [leader] = (await groupRuns(prisma, id, false)).runs
  return {
    locale,
    title: group.name,
    text: [
      t.group(displayName),
      t.players(group._count.members),
      leader && t.leads(leader.player.displayName, leader.wins),
    ]
      .filter(Boolean)
      .join(' '),
    championId: leader?.team[0]?.championId,
  }
}

const PAGES = {
  defis: challengePreview,
  runs: runPreview,
  groupes: groupPreview,
  i: invitePreview,
}
const UUID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i

const escapeHtml = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

async function splashOf(champions: Champions, id?: number | null) {
  if (!id) {
    return
  }
  // Sans la liste de Riot, l'image du site suffit.
  const list = await champions().catch(() => null)
  const key = list?.champions.find((one) => one.id === id)?.key
  // Seul nom de fichier qui diffère de la clé donnée par Riot.
  const file = key?.replace('Fiddlesticks', 'FiddleSticks')
  return (
    file &&
    `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${file}_0.jpg`
  )
}

/**
 * Une page qui n'est lue que par les robots d'aperçu : ils n'exécutent pas le site.
 * Une page privée ou introuvable donne l'aperçu du site, sans dire laquelle des deux.
 */
export async function previewPage(
  prisma: PrismaClient,
  champions: Champions,
  origin: string,
  path: string,
) {
  const url = new URL(origin)
  url.pathname = path
  const [, page = '', id = ''] = url.pathname.split('/')
  const read = Object.hasOwn(PAGES, page) && PAGES[page as keyof typeof PAGES]
  const isReadable = read && (page === 'i' || UUID.test(id))
  const found = isReadable ? await read(prisma, id) : null

  const site = url.hostname.startsWith('nuzlol') ? 'nuzlol' : 'elorace'
  const siteName = site === 'nuzlol' ? 'Nuzlol' : 'Elorace'
  const { locale, title, text, championId } = found ?? {
    locale: 'fr' as const,
    title: siteName,
    text: fr[site],
  }
  const image =
    (await splashOf(champions, championId)) ?? `${origin}/apercu.jpg`
  const tags = {
    'og:site_name': siteName,
    'og:type': 'website',
    'og:url': url.href,
    'og:title': title,
    'og:description': text,
    'og:image': image,
  }
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<meta name="robots" content="noindex">
<meta name="description" content="${escapeHtml(text)}">
<meta name="theme-color" content="#f2ee3c">
<meta name="twitter:card" content="summary_large_image">
${Object.entries(tags)
  .map(
    ([name, value]) =>
      `<meta property="${name}" content="${escapeHtml(value)}">`,
  )
  .join('\n')}
</head>
<body><a href="${escapeHtml(url.href)}">${escapeHtml(title)}</a></body>
</html>
`
}

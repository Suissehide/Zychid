import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { cn } from '@zychid/ui/cn'
import { Note, Tag } from '@zychid/ui/data'
import { toast } from '@zychid/ui/feedback'
import { api, refresh, useMe } from '@zychid/ui/site/api'
import { Star, Users } from 'lucide-react'

import type { Card, Head } from '../api'
import {
  duelOf,
  mineOf,
  nameOf,
  playersOf,
  type Status,
  statusOf,
} from '../challenge'
import { useLanguage } from '../i18n'
import { teamDuel } from '../teams'
import { GameTag } from './game-tag'
import { LiveLine } from './live'
import { EmblemTile } from './team'
import { daysTo, useDates, useNow } from './time'

export function StatusTag({ status }: { status: Status }) {
  const { t } = useLanguage()
  return <Tag kind={status}>{t.status[status]}</Tag>
}

export function StarButton({
  challenge,
  size = 24,
}: {
  challenge: Pick<Head, 'id' | 'name' | 'isFavourite'>
  size?: number
}) {
  const { t, errorText } = useLanguage()
  const toggle = useMutation({
    mutationFn: () =>
      api(
        `/challenges/${challenge.id}/favourite`,
        challenge.isFavourite ? 'DELETE' : 'PUT',
      ),
    onSuccess: () => refresh('challenges'),
    onError: (error) => toast(errorText(error), 'error'),
  })
  // L'étoile change au clic, sans attendre le serveur.
  const isOn = toggle.isPending !== challenge.isFavourite
  return (
    <button
      aria-label={t.card.favourite(challenge.name)}
      aria-pressed={isOn}
      className="relative z-10 grid size-11 shrink-0 place-items-center border-0 bg-transparent text-ink aria-pressed:text-primary"
      disabled={toggle.isPending}
      onClick={() => toggle.mutate()}
      type="button"
    >
      <Star aria-hidden fill={isOn ? 'currentColor' : 'none'} size={size} />
    </button>
  )
}

/** Ma place et l'écart, ou qui mène quand je regarde de loin. */
function Standing({ card, isDone }: { card: Card; isDone: boolean }) {
  const { t } = useLanguage()
  const me = useMe()
  const mine = mineOf(card.players, me?.id)
  if (!mine) {
    const [first] = card.players.filter(({ place }) => place === 1)
    return (
      <span className="font-bold text-nav">
        {first
          ? (isDone ? t.card.winner : t.card.leader)(nameOf(first))
          : t.card.nobody}
      </span>
    )
  }
  const duel = duelOf(card.players, card.rankBy, me?.id)
  const isPodium = mine.place !== null && mine.place <= 3
  const text = () => {
    if (mine.place === null) {
      return t.card.unranked
    }
    if (!(duel && isPodium) || duel.kind === 'watch') {
      return t.card.outOf(card.players.length)
    }
    const rival = nameOf(duel.left)
    return duel.gap ? t.card[duel.kind](duel.gap, rival) : t.card.tie(rival)
  }
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        className={cn(
          'display text-[64px] leading-[52px]',
          isPodium && 'text-primary',
        )}
      >
        {mine.place ?? '–'}
      </span>
      <span className="flex min-w-0 flex-col text-sm">
        <span className="font-bold">{t.card.place}</span>
        <span className="font-semibold text-muted">{text()}</span>
      </span>
    </span>
  )
}

/** Même chose en équipes : la place de la mienne, son emblème et l'écart. */
function TeamStanding({ card, isDone }: { card: Card; isDone: boolean }) {
  const { t } = useLanguage()
  const me = useMe()
  const { teams, rankBy, players } = card
  const mine = mineOf(players, me?.id)?.teamId
  const team = teams.find(({ id }) => id === mine)
  if (!team) {
    const [first] = teams.filter(({ place }) => place === 1)
    return (
      <span className="font-bold text-nav">
        {first
          ? (isDone ? t.teams.winner : t.teams.leader)(first.name)
          : t.card.nobody}
      </span>
    )
  }
  const duel = teamDuel(teams, rankBy, mine)
  const text = () => {
    if (team.place === null || !duel || duel.kind === 'watch') {
      return null
    }
    const rival = duel.left.name
    return duel.gap ? t.card[duel.kind](duel.gap, rival) : t.card.tie(rival)
  }
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        className={cn(
          'display text-[64px] leading-[52px]',
          team.place !== null && team.place <= 3 && 'text-primary',
        )}
      >
        {team.place ?? '–'}
      </span>
      <EmblemTile emblem={team.emblem} size={48} tone="mine" />
      <span className="flex min-w-0 flex-col text-sm">
        <span className="font-bold">
          {team.place === null
            ? t.teams.unplaced(team.name)
            : t.teams.place(team.name, t.place(team.place), teams.length)}
        </span>
        <span className="font-semibold text-muted">{text()}</span>
      </span>
    </span>
  )
}

function ChallengeCard({ card }: { card: Card }) {
  const { t } = useLanguage()
  const { range, day } = useDates()
  const now = useNow()
  const status = statusOf(card, now)
  const isTeamed = card.teamSize !== null
  const Place = isTeamed ? TeamStanding : Standing
  const when = {
    upcoming: () => t.time.startsIn(daysTo(card.startsAt, now)),
    active: () => t.time.stillDays(daysTo(card.endsAt, now)),
    done: () => t.time.since(day(card.endsAt)),
  }
  const left = (
    <span className="font-semibold text-muted text-sm">{when[status]()}</span>
  )
  return (
    <li
      className={cn(
        'relative flex min-w-0 flex-col gap-4 p-[18px]',
        status === 'done'
          ? 'border-2 border-line p-4 hover:border-muted'
          : 'bg-surface hover:bg-raised',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Link
            className={cn(
              'display break-words text-[34px] leading-[34px] no-underline after:absolute after:inset-0',
              status === 'done' ? 'text-muted' : 'text-ink',
            )}
            params={{ challengeId: card.id }}
            to="/defis/$challengeId"
          >
            {card.name}
          </Link>
          <span className="font-semibold text-muted text-sm">
            {range(card)}, {t.players(playersOf(card.players).length)}
            {isTeamed && `, ${t.teams.count(card.teams.length)}`}
          </span>
        </div>
        <span className="-mt-1.5 -mr-2.5">
          <StarButton challenge={card} />
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {status === 'upcoming' ? (
          card.isIn && (
            <Note className="font-bold" icon={Users}>
              {t.card.entered}
            </Note>
          )
        ) : (
          <Place card={card} isDone={status === 'done'} />
        )}
        {!isTeamed && left}
      </div>
      <span className="flex items-center gap-3">
        <GameTag game={card.game} />
        <StatusTag status={status} />
        {/* Le nom de l'équipe et de sa rivale prend toute la ligne du dessus. */}
        {isTeamed && <span className="ml-auto">{left}</span>}
      </span>
      <LiveLine rows={card.players} />
    </li>
  )
}

export const CardGrid = ({
  cards,
  className,
}: {
  cards: Card[]
  className?: string
}) => (
  <ul
    className={cn(
      'm-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2 lg:gap-6',
      className,
    )}
  >
    {cards.map((card) => (
      <ChallengeCard card={card} key={card.id} />
    ))}
  </ul>
)

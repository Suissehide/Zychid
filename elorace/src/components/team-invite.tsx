import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { RankCrest } from '@zychid/ui/data'
import { Banner } from '@zychid/ui/feedback'
import { useRankName } from '@zychid/ui/site/riot-account'
import { Check, Lock, Plus } from 'lucide-react'

import type { Invite, InviteTeam, Rank } from '../api'
import { statusOf } from '../challenge'
import { useLanguage } from '../i18n'
import { averageRank } from '../teams'
import { EmblemTile } from './team'
import { useDates } from './time'

export const placesIn = (
  { members }: InviteTeam,
  { teamSize }: Pick<Invite, 'teamSize'>,
) => Math.max(0, (teamSize ?? 0) - members.length)

const FullTag = () => {
  const { t } = useLanguage()
  return (
    <span className="inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap border border-muted px-2.5 font-bold text-xs">
      <Lock aria-hidden size={14} />
      {t.teams.full}
    </span>
  )
}

const Places = ({ count }: { count: number }) => {
  const { t } = useLanguage()
  return count ? (
    <span className="shrink-0 font-bold text-sm">{t.teams.free(count)}</span>
  ) : (
    <FullTag />
  )
}

function MemberRank({ rank }: { rank: Rank | null }) {
  const { t } = useLanguage()
  const rankName = useRankName()
  return (
    <span className="flex shrink-0 items-center gap-3">
      <RankCrest size={22} tier={rank?.tier ?? null} />
      <span className="flex flex-col">
        <span className="num text-[18px] leading-5">
          {rank ? rankName(rank) : t.account.unranked}
        </span>
        {rank && (
          <span className="font-semibold text-muted text-sm">
            {t.lp(rank.leaguePoints ?? 0)}
          </span>
        )}
      </span>
    </span>
  )
}

/** Les équipes en cartes à choisir ; une équipe pleine reste lisible. */
export function TeamChoice({
  invite,
  value,
  onChange,
}: {
  invite: Invite
  value?: string
  onChange: (id: string) => void
}) {
  const { t } = useLanguage()
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-2 p-0 font-bold text-sm">{t.teams.pick}</legend>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {invite.teams.map((team) => {
          const places = placesIn(team, invite)
          return (
            <label
              className="flex min-w-0 flex-col gap-2.5 border border-muted bg-surface p-4 has-disabled:border-dashed has-disabled:bg-transparent has-checked:border-3 has-checked:border-primary has-checked:bg-raised has-checked:p-3.5 has-focus-visible:outline-3 has-focus-visible:outline-primary has-focus-visible:outline-offset-3"
              key={team.id}
            >
              <input
                aria-label={`${team.name}, ${places ? t.teams.free(places) : t.teams.full}`}
                checked={team.id === value}
                className="sr-only"
                disabled={places === 0}
                name="equipe"
                onChange={() => onChange(team.id)}
                type="radio"
              />
              <span className="flex items-center gap-3">
                <EmblemTile
                  emblem={team.emblem}
                  tone={team.id === value ? 'mine' : 'plain'}
                />
                <span className="display min-w-0 flex-1 break-words text-[26px] leading-[26px]">
                  {team.name}
                </span>
                {team.id === value ? (
                  <Check aria-hidden className="text-primary" size={22} />
                ) : (
                  <Places count={places} />
                )}
              </span>
              {team.members.map(({ id, displayName, rank }) => (
                <span className="flex items-center gap-2" key={id}>
                  <span className="min-w-0 flex-1 truncate font-bold text-nav">
                    {displayName}
                  </span>
                  <MemberRank rank={rank} />
                </span>
              ))}
              {team.members.length === 0 && (
                <span className="font-semibold text-muted text-sm">
                  {t.teams.empty}
                </span>
              )}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Les équipes en liste, quand il n'y a rien à choisir. */
export const TeamList = ({ invite }: { invite: Invite }) => {
  const { t } = useLanguage()
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {invite.teams.map((team) => (
        <li className="flex items-center gap-3" key={team.id}>
          <EmblemTile emblem={team.emblem} size={40} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-bold">{team.name}</span>
            <span className="truncate font-medium text-muted text-xs">
              {team.members.map(({ displayName }) => displayName).join(', ') ||
                t.teams.empty}
            </span>
          </span>
          <Places count={placesIn(team, invite)} />
        </li>
      ))}
    </ul>
  )
}

/** Plus une place nulle part. */
export function AllFull({ invite }: { invite: Invite }) {
  const { t } = useLanguage()
  const { day } = useDates()
  const count = invite.teams.length
  return (
    <>
      <Banner title={t.teams.allFull}>
        {statusOf(invite) === 'active'
          ? t.teams.allFullStarted(count, day(invite.startsAt))
          : t.teams.allFullText(count)}
      </Banner>
      <TeamList invite={invite} />
      <Button asChild>
        <Link to="/defis">{t.teams.toMine}</Link>
      </Button>
      <Button asChild variant="secondary">
        <Link to="/creer">
          <Plus aria-hidden />
          {t.nav.create}
        </Link>
      </Button>
    </>
  )
}

/** En y allant, mon équipe dépasse une autre de deux joueurs ou plus. */
export function Uneven({ invite, teamId }: { invite: Invite; teamId: string }) {
  const { t } = useLanguage()
  const mine = invite.teams.find(({ id }) => id === teamId)
  const others = invite.teams.filter(({ id }) => id !== teamId)
  if (!mine || statusOf(invite) !== 'upcoming') {
    return null
  }
  const size = mine.members.length + 1
  const least = Math.min(...others.map(({ members }) => members.length))
  if (size - least < 2) {
    return null
  }
  const levelOf = ({ members }: InviteTeam) =>
    averageRank(members.map(({ rank }) => rank)) ?? -1
  const isBest = others.every((team) => levelOf(team) < levelOf(mine))
  return (
    <Banner
      title={(isBest ? t.teams.uneven : t.teams.against)(size, least)}
      tone="alert"
    >
      {t.teams.unevenText(invite.owner.displayName)}
    </Banner>
  )
}

/** Ce qui s'est passé : l'équipe s'est remplie pendant que je lisais. */
export function TakenBanner({
  invite,
  teamId,
}: {
  invite: Invite
  teamId: string
}) {
  const { t } = useLanguage()
  const team = invite.teams.find(({ id }) => id === teamId)
  const last = team?.members.at(-1)
  const open = invite.teams.filter((one) => placesIn(one, invite) > 0)
  return (
    team && (
      <Banner title={t.teams.taken(team.name)} tone="error">
        {last && t.teams.takenBy(last.displayName)}{' '}
        {open.length
          ? t.teams.left(open.map(({ name }) => name).join(', '))
          : t.teams.noneLeft}
      </Banner>
    )
  )
}

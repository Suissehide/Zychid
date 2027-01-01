import { cn } from '@zychid/ui/cn'
import { RankCrest } from '@zychid/ui/data'
import { useReorder } from '@zychid/ui/motion'
import { useMe } from '@zychid/ui/site/api'
import {
  OverlayPage,
  OverlaySettings,
  type Sizes,
} from '@zychid/ui/site/overlay'
import type { Format } from '@zychid/ui/site/overlay-page'
import { Page } from '@zychid/ui/site/page'
import { useRankName } from '@zychid/ui/site/riot-account'
import type { ReactNode } from 'react'

import {
  type Challenge,
  type Overlay,
  queries,
  type Rank,
  type Row,
} from '../api'
import { duelOf, mineOf, statusOf } from '../challenge'
import { useLanguage } from '../i18n'
import { fullRank, teamDuel } from '../teams'
import { Portrait, signed } from './ranking'
import { EmblemTile } from './team'
import { useDates, useNow } from './time'

const SIZES: Sizes = { bandeau: [960, 112], colonne: [420, 456] }
/** Lignes de la colonne ; la mienne remplace la dernière si je suis plus bas. */
const LINES = 6

export const ChallengeOverlayPage = ({
  id,
  format,
}: {
  id: string
  format?: Format
}) => (
  <OverlayPage query={queries.overlay(id)}>
    {(challenge) => <View challenge={challenge} format={format} />}
  </OverlayPage>
)

/** Pour un inscrit : de quoi montrer le défi pendant un live. */
export function ChallengeOverlay({ challenge }: { challenge: Challenge }) {
  const { t } = useLanguage()
  const me = useMe()
  if (!(challenge.overlayKey && me)) {
    return null
  }
  const seen = {
    ...challenge,
    meId: me.id,
    players: challenge.players.map((row) => ({
      ...row,
      played: row.games.length,
    })),
  }
  return (
    <Page className="pt-0 pb-8 lg:pt-0 lg:pb-10">
      <OverlaySettings
        overlayKey={challenge.overlayKey}
        sizes={SIZES}
        subject={challenge.name}
        text={t.overlayText}
      >
        {(format) => <View challenge={seen} format={format} />}
      </OverlaySettings>
    </Page>
  )
}

const View = ({
  challenge,
  format,
}: {
  challenge: Overlay
  format?: Format
}) =>
  format === 'colonne' ? (
    <Column challenge={challenge} />
  ) : (
    <Band challenge={challenge} />
  )

/** Ce qui reste avant le début ou la fin. */
function When({ challenge }: { challenge: Overlay }) {
  const { t, time } = useLanguage()
  const { day, left } = useDates()
  const now = useNow()
  const { startsAt, endsAt } = challenge
  return {
    upcoming: () => t.time.starts(day(startsAt), time(startsAt)),
    active: () => t.time.still(left(endsAt, now)),
    done: () => t.status.done,
  }[statusOf(challenge, now)]()
}

/** L'écart avec le voisin au classement, entre joueurs ou entre équipes. */
function useGap(challenge: Overlay) {
  const { t } = useLanguage()
  const { teamSize, teams, players, rankBy, meId } = challenge
  if (statusOf(challenge) === 'upcoming') {
    return null
  }
  const say = (gap: number, kind: string, name: string) => {
    if (gap === 0) {
      return t.card.tie(name)
    }
    return (kind === 'ahead' ? t.card.ahead : t.card.behind)(gap, name)
  }
  if (teamSize !== null) {
    const teamId = mineOf<Row>(players, meId)?.teamId
    const duel = teamDuel(teams, rankBy, teamId)
    return duel && duel.kind !== 'watch'
      ? say(duel.gap, duel.kind, duel.left.name)
      : null
  }
  const duel = duelOf<Row>(players, rankBy, meId)
  return duel && duel.kind !== 'watch'
    ? say(duel.gap, duel.kind, duel.left.displayName)
    : null
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <span className="flex flex-col">
      <span className="num text-[34px] leading-[36px]">{value}</span>
      <span className="whitespace-nowrap font-semibold text-sm">{label}</span>
    </span>
  )
}

function Band({ challenge }: { challenge: Overlay }) {
  const { t } = useLanguage()
  const rankName = useRankName()
  const gap = useGap(challenge)
  const { players, meId, teams, game } = challenge
  const me = mineOf(players, meId)
  if (!me) {
    return null
  }
  const team = teams.find(({ id }) => id === me.teamId)
  // En équipes, c'est la place de l'équipe qui compte.
  const place = challenge.teamSize === null ? me.place : team?.place
  const isTft = game === 'tft'
  return (
    <section
      aria-label={challenge.name}
      className="flex h-28 w-[960px] items-center bg-ground text-ink [clip-path:polygon(0_0,100%_0,calc(100%-24px)_100%,0_100%)]"
    >
      <span className="display grid h-full w-[132px] shrink-0 place-items-center bg-primary pr-5 text-[72px] text-ground normal-case leading-none [clip-path:polygon(0_0,100%_0,calc(100%-24px)_100%,0_100%)]">
        {place ? t.place(place) : '–'}
      </span>
      <span className="flex w-[256px] shrink-0 items-center gap-3 pr-3">
        {team ? (
          <EmblemTile emblem={team.emblem} size={72} tone="mine" />
        ) : (
          <Portrait row={me} size={72} />
        )}
        <span className="flex min-w-0 flex-col">
          <span className="display truncate text-[32px] leading-[34px]">
            {me.displayName}
          </span>
          <span className="truncate font-semibold text-muted text-nav">
            {team?.name ?? me.alias ?? challenge.name}
          </span>
        </span>
      </span>
      <span className="flex w-[206px] shrink-0 items-center gap-2.5">
        <RankCrest size={60} tier={me.rank?.tier ?? null} />
        <span className="flex flex-col">
          <span className="num text-[28px] leading-[30px]">
            {me.rank ? rankName(me.rank) : t.account.unranked}
          </span>
          {me.rank && (
            <span className="font-semibold text-nav">
              {t.lp(me.rank.leaguePoints ?? 0)}
              {me.gain !== null && me.played > 0 && (
                <span className="ml-2 font-bold text-primary">
                  {signed(me.gain)}
                </span>
              )}
            </span>
          )}
        </span>
      </span>
      <span className="w-[126px] shrink-0">
        <Figure
          label={isTft ? t.tft.topsOf : t.table.recordOf}
          value={`${me.wins} / ${isTft ? me.played : me.losses}`}
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col pr-9 font-bold text-nav">
        {gap && <span className="line-clamp-2">{gap}</span>}
        <span className="truncate font-semibold text-muted">
          <When challenge={challenge} />
        </span>
      </span>
    </section>
  )
}

interface Line {
  id: string
  isMine: boolean
  place: number | null
  face: ReactNode
  name: string
  note?: string | null
  rank: ReactNode
}

/** Les premiers, et toujours moi. */
const shown = (lines: Line[]) => {
  const first = lines.slice(0, LINES)
  const mine = lines.find(({ isMine }) => isMine)
  return mine && !first.includes(mine)
    ? [...first.slice(0, LINES - 1), mine]
    : first
}

function useLines(challenge: Overlay): Line[] {
  const { t } = useLanguage()
  const rankName = useRankName()
  const { teams, players, rankBy, meId, teamSize } = challenge
  const score = (value: string, note?: string, isMine = false) => (
    <>
      <span className="num text-[22px] leading-6">{value}</span>
      {note && <span className={cn(!isMine && 'text-muted')}>{note}</span>}
    </>
  )
  const ranked = (rank: Rank | null, isMine: boolean) =>
    rank?.tier
      ? score(rankName(rank), t.lp(rank.leaguePoints ?? 0), isMine)
      : score(t.account.unranked)
  if (teamSize !== null) {
    const mine = mineOf<Row>(players, meId)?.teamId
    return teams.map((squad) => ({
      id: squad.id,
      isMine: squad.id === mine,
      place: squad.place,
      face: (
        <EmblemTile
          emblem={squad.emblem}
          size={44}
          tone={squad.id === mine ? 'flat' : 'plain'}
        />
      ),
      name: squad.name,
      rank:
        rankBy === 'progress'
          ? score(`${signed(squad.total)} LP`)
          : squad.points === null
            ? score(t.teams.noAverage)
            : ranked(fullRank(squad.points), squad.id === mine),
    }))
  }
  return players.map((row) => {
    const isMine = row.userId === meId
    return {
      id: row.id,
      isMine,
      place: row.place,
      face: <Portrait row={row} size={44} />,
      name: row.displayName,
      note: row.alias,
      rank:
        rankBy === 'progress' && row.gain !== null
          ? score(
              `${signed(row.gain)} LP`,
              row.rank ? rankName(row.rank) : undefined,
              isMine,
            )
          : ranked(row.rank, isMine),
    }
  })
}

function Column({ challenge }: { challenge: Overlay }) {
  const list = useReorder<HTMLUListElement>()
  const lines = useLines(challenge)
  return (
    <section
      aria-label={challenge.name}
      className="w-[420px] bg-ground text-ink"
    >
      <div className="flex h-[72px] flex-col justify-center px-4">
        <span className="display truncate text-[32px] leading-[34px]">
          {challenge.name}
        </span>
        <span className="font-semibold text-muted text-nav">
          <When challenge={challenge} />
        </span>
      </div>
      <ul className="m-0 list-none p-0" ref={list}>
        {shown(lines).map(({ id, isMine, place, face, name, note, rank }) => (
          <li
            className={cn(
              'flex h-16 items-center gap-3 border-line border-t-2 pr-4 pl-3',
              isMine && 'bg-primary text-ground',
            )}
            key={id}
          >
            <span className="display w-9 shrink-0 text-center text-[36px] leading-none">
              {place ?? '–'}
            </span>
            {face}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="display truncate text-[28px] leading-[30px]">
                {name}
              </span>
              {note && (
                <span
                  className={cn(
                    'truncate font-semibold text-xs',
                    !isMine && 'text-muted',
                  )}
                >
                  {note}
                </span>
              )}
            </span>
            <span className="flex shrink-0 flex-col text-right font-semibold text-sm">
              {rank}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

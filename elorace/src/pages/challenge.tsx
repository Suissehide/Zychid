import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Versus } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Note, RankCrest } from '@zychid/ui/data'
import { Banner, Confirm, EmptyBox, toast } from '@zychid/ui/feedback'
import { PageTitle, SectionTitle, tabLink } from '@zychid/ui/layout'
import { TabList } from '@zychid/ui/motion'
import { api, queryClient, refresh, useMe } from '@zychid/ui/site/api'
import { HEROES, useChampions } from '@zychid/ui/site/champions'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { RefreshButton } from '@zychid/ui/site/refresh'
import { useRankName } from '@zychid/ui/site/riot-account'
import { useShare } from '@zychid/ui/site/share'
import { useTitle } from '@zychid/ui/site/title'
import {
  Calendar,
  CircleCheck,
  CircleStop,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  Share2,
  Trophy,
} from 'lucide-react'
import { useState } from 'react'

import { type Challenge, queries, type Racer, type Row } from '../api'
import {
  duelOf,
  mineOf,
  nameOf,
  picks,
  playersOf,
  type Status,
  scoreBy,
  statusOf,
  tie,
  winrate,
} from '../challenge'
import { StarButton, StatusTag } from '../components/cards'
import { RankCurve, TeamCurve } from '../components/curve'
import { DiscordNotice } from '../components/discord-messages'
import { AnyDuel } from '../components/duel'
import { useFaces } from '../components/faces'
import { GameTag } from '../components/game-tag'
import { GameRow } from '../components/games'
import { InviteLink } from '../components/invite-link'
import { InvitePlayersButton } from '../components/invite-players'
import { LiveBlock } from '../components/live'
import { ChallengeOverlay } from '../components/overlay'
import { PlayerPanel, useSetCut } from '../components/player'
import {
  Alias,
  type Line,
  MeTag,
  Portrait,
  Ranking,
  signed,
} from '../components/ranking'
import { Stats } from '../components/stats'
import { TeamLabel } from '../components/team'
import { TeamSlots, TeamView, TeamWinner } from '../components/team-tab'
import { TftGameRow } from '../components/tft'
import { useDates, useNow } from '../components/time'
import { FaceToFace } from '../components/versus'
import { useLanguage } from '../i18n'
import { squadsOf, teamDuel } from '../teams'
import { traitsOf } from '../tft'

export type ChallengeTab = 'stats' | 'duel'

const MAINS = 3
const TRAITS = 2
const LAST_GAMES = 5
const SLOTS = 4

/** Les lignes du classement, avec ce que chacun joue le plus. */
const linesOf = (challenge: Challenge): Line[] =>
  challenge.game === 'tft'
    ? challenge.players.map((player) => ({
        ...player,
        played: player.games.length,
        mains: [],
        traits: traitsOf(player.games)
          .slice(0, TRAITS)
          .map(({ id }) => id),
      }))
    : challenge.players.map((player) => ({
        ...player,
        played: player.games.length,
        mains: picks(player.games, MAINS).map(({ championId }) => championId),
        traits: [],
      }))

/** Les dernières parties, tous joueurs confondus. */
const lastOf = <G extends { endedAt: number }>(
  players: (Row & { games: G[] })[],
) =>
  players
    .flatMap((player) => player.games.map((game) => ({ player, game })))
    .sort((a, b) => b.game.endedAt - a.game.endedAt)
    .slice(0, LAST_GAMES)

function LastGames({ challenge }: { challenge: Challenge }) {
  const me = useMe()
  const mine = mineOf<Row>(challenge.players, me?.id)?.teamId
  const teamOf = ({ teamId }: Row) => {
    const team = challenge.teams.find(({ id }) => id === teamId)
    return team && <TeamLabel isMine={teamId === mine} team={team} />
  }
  return (
    <ul className="m-0 list-none p-0">
      {challenge.game === 'tft'
        ? lastOf(challenge.players).map(({ player, game }) => (
            <TftGameRow
              game={game}
              key={`${player.id}${game.matchId}`}
              team={teamOf(player)}
              who={nameOf(player)}
            />
          ))
        : lastOf(challenge.players).map(({ player, game }) => (
            <GameRow
              game={game}
              key={`${player.id}${game.matchId}`}
              team={teamOf(player)}
              who={nameOf(player)}
            />
          ))}
    </ul>
  )
}

export function ChallengePage({
  id,
  onglet,
  joueur,
}: {
  id: string
  onglet?: ChallengeTab
  joueur?: string
}) {
  const me = useMe()
  const navigate = useNavigate()
  const now = useNow()
  const { data, error } = useQuery(queries.challenge(id))
  useTitle(data?.name)
  if (error && !data) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  const status = statusOf(data, now)
  const player = data.players.find((one) => one.id === joueur)
  return (
    <>
      <Page className="gap-5 pb-5 lg:gap-6 lg:pb-5">
        <Head challenge={data} now={now} status={status} />
        {status !== 'upcoming' && <Tabs id={id} tab={onglet} />}
      </Page>
      {status === 'upcoming' ? (
        <Upcoming challenge={data} now={now} />
      ) : (
        <>
          {!onglet && <RankingTab challenge={data} status={status} />}
          {onglet === 'stats' && (
            <Page>
              <Stats challenge={data} />
            </Page>
          )}
          {onglet === 'duel' && (
            <FaceToFace
              challenge={data}
              wrap={(children) => (
                <Page className="pt-6 pb-6 lg:pt-8 lg:pb-6">{children}</Page>
              )}
            />
          )}
        </>
      )}
      {data.isIn && status !== 'done' && !onglet && (
        <>
          <DiscordNotice challenge={data} />
          <ChallengeOverlay challenge={data} />
          <Leave challenge={data} />
        </>
      )}
      {player && status !== 'upcoming' && (
        <PlayerPanel
          challenge={data}
          isMe={player.userId === me?.id}
          onClose={() =>
            navigate({
              to: '/defis/$challengeId',
              params: { challengeId: id },
              search: { onglet },
              replace: true,
              resetScroll: false,
            })
          }
          player={player}
        />
      )}
    </>
  )
}

function Head({
  challenge,
  status,
  now,
}: {
  challenge: Challenge
  status: Status
  now: number
}) {
  const { t, time } = useLanguage()
  const { day, left, range } = useDates()
  const me = useMe()
  const share = useShare(
    challenge.name,
    `/defis/${challenge.id}`,
    t.challenge.shared,
  )
  const { startsAt, endsAt } = challenge
  const when = {
    upcoming: () => t.time.starts(day(startsAt), time(startsAt)),
    active: () => t.time.still(left(endsAt, now)),
    done: () => t.time.since(day(endsAt)),
  }
  return (
    <header className="flex flex-col gap-4 lg:gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start justify-between gap-4 lg:items-center lg:justify-start">
          <PageTitle className="min-w-0">{challenge.name}</PageTitle>
          {me && (
            <span className="-mr-2.5">
              <StarButton challenge={challenge} size={26} />
            </span>
          )}
        </div>
        <div className="flex shrink-0 gap-3 max-lg:order-last max-lg:flex-wrap max-lg:*:flex-1">
          {challenge.isPublic && (
            <Button onClick={share} size="sm" variant="secondary">
              <Share2 aria-hidden />
              {t.challenge.share}
            </Button>
          )}
          {status === 'active' && (
            <InvitePlayersButton
              challenge={challenge}
              size="sm"
              variant="secondary"
            />
          )}
          {challenge.isOwner && (
            <Button asChild size="sm" variant="secondary">
              <Link
                params={{ challengeId: challenge.id }}
                to="/defis/$challengeId/gerer"
              >
                <Settings aria-hidden />
                {t.challenge.manage}
              </Link>
            </Button>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-x-6 gap-y-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-x-6 gap-y-1.5 lg:flex-row lg:flex-wrap lg:items-center">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-bold lg:gap-x-6">
            <GameTag game={challenge.game} />
            <StatusTag status={status} />
            {when[status]()}
          </span>
          <Note className="text-muted text-nav" icon={Calendar} size={18}>
            {range(challenge)}
          </Note>
          <Note className="text-muted text-nav" icon={CircleStop} size={18}>
            {(challenge.teamSize === null
              ? t.challenge.max
              : t.teams.maxPlayer)(challenge.maxGames)}
          </Note>
          <Note className="text-muted text-nav" icon={Trophy} size={18}>
            {challenge.rankBy === 'final'
              ? t.challenge.final
              : t.challenge.progress}
          </Note>
        </div>
        {status === 'active' && <Freshness challenge={challenge} />}
      </div>
      {challenge.readFailed && status === 'active' && (
        <Banner title={t.challenge.down} tone="error">
          {challenge.readAt
            ? t.challenge.downText(time(challenge.readAt))
            : t.challenge.downNever}
        </Banner>
      )}
    </header>
  )
}

function Freshness({ challenge }: { challenge: Challenge }) {
  const { t, ago, errorText } = useLanguage()
  const { queryKey } = queries.challenge(challenge.id)
  const reread = useMutation({
    mutationFn: () =>
      api<Challenge>(`/challenges/${challenge.id}/refresh`, 'POST'),
    onSuccess: (page) => queryClient.setQueryData(queryKey, page),
    onError: (error) => toast(errorText(error), 'error'),
  })
  return (
    <div className="flex items-center justify-between gap-3 lg:shrink-0">
      <Note className="text-muted" icon={CircleCheck}>
        {challenge.readAt
          ? t.challenge.upToDate(ago(challenge.readAt).toLowerCase())
          : t.challenge.never}
      </Note>
      {challenge.isIn && (
        <RefreshButton
          isReading={reread.isPending}
          nextReadAt={challenge.nextReadAt}
          onClick={() => reread.mutate()}
        />
      )}
    </div>
  )
}

function Tabs({ id, tab }: { id: string; tab?: ChallengeTab }) {
  const { t } = useLanguage()
  const tabs = [
    [t.challenge.ranking, undefined],
    [t.challenge.stats, 'stats'],
    [t.challenge.versus, 'duel'],
  ] as const
  return (
    <TabList
      className="gap-6"
      current={tabs.findIndex(([, value]) => value === tab)}
      label={t.challenge.tabsLabel}
    >
      {tabs.map(([label, value]) => (
        <Link
          aria-current={tab === value ? 'page' : undefined}
          className={tabLink(tab === value)}
          key={label}
          params={{ challengeId: id }}
          replace
          resetScroll={false}
          search={{ onglet: value }}
          to="/defis/$challengeId"
        >
          {label}
        </Link>
      ))}
    </TabList>
  )
}

function Hero({
  challenge,
  status,
  isFresh,
}: {
  challenge: Challenge
  status: Status
  isFresh: boolean
}) {
  const { t } = useLanguage()
  const { art } = useChampions()
  const me = useMe()
  if (status === 'done') {
    return <Winner challenge={challenge} />
  }
  return isFresh ? (
    <Versus
      className="items-start"
      height={320}
      {...art(HEROES.zyra)}
      imageHeight={200}
      tone="primary"
      width="50.5%"
    >
      <h2 className="display m-0 text-[72px] leading-[66px] lg:text-[124px] lg:leading-[114px]">
        {t.challenge.go}
      </h2>
      <p className="m-0 font-bold text-lead">{t.challenge.goText}</p>
    </Versus>
  ) : (
    <AnyDuel challenge={challenge} meId={me?.id} withLive />
  )
}

function Winner({ challenge }: { challenge: Challenge }) {
  const { t } = useLanguage()
  const { art } = useChampions()
  const isTft = challenge.game === 'tft'
  const faces = useFaces(isTft)
  const rankName = useRankName()
  const players: Racer[] = challenge.players
  const winners = players.filter(({ place }) => place === 1)
  const [first] = winners
  const names = [...new Set(winners.map(({ displayName }) => displayName))]
  const again = (
    <Button asChild className="mt-5" variant="dark">
      <Link search={{ reprendre: challenge.id }} to="/creer">
        <RefreshCw aria-hidden />
        {t.challenge.again}
      </Link>
    </Button>
  )
  const none = (
    <Versus
      className="items-start"
      height={360}
      {...art(HEROES.teemo)}
      imageHeight={200}
      tone="muted"
    >
      <h2 className="display m-0 text-[52px] leading-[50px] lg:text-[92px] lg:leading-[88px]">
        {t.challenge.noWinner}
      </h2>
      <p className="m-0 mt-2 font-bold text-lead">{t.challenge.noWinnerText}</p>
      {again}
    </Versus>
  )
  if (challenge.teamSize !== null) {
    return <TeamWinner again={again} challenge={challenge} none={none} />
  }
  if (!first?.rank) {
    return none
  }
  const rank = `${rankName(first.rank)}, ${t.lp(first.rank.leaguePoints ?? 0)}`
  return (
    <Versus
      className="items-start"
      height={420}
      {...faces.art(first)}
      imageHeight={210}
      tone="ink"
      width="52%"
    >
      <Note className="font-bold text-lead" icon={Trophy} size={22}>
        {names.length > 1 ? t.challenge.winners : t.challenge.winner}
      </Note>
      <h2 className="display m-0 mt-2 break-words lg:mt-6 text-[clamp(56px,9cqw,136px)] leading-[0.94]">
        {names.join(' + ')}
      </h2>
      {winners.length === 1 && <Alias className="text-lead" row={first} />}
      <p className="m-0 mt-2 font-bold text-lead">
        {isTft
          ? t.tft.winnerText(rank, first.wins, first.games.length)
          : t.challenge.winnerText(
              rank,
              signed(first.gain ?? 0),
              first.games.length,
            )}
      </p>
      {again}
    </Versus>
  )
}

/** Ce qui mérite une explication sous le tableau. */
function Remarks({
  challenge,
  isFresh,
}: {
  challenge: Challenge
  isFresh: boolean
}) {
  const { t, percent, decimal, locale } = useLanguage()
  const { day } = useDates()
  const { rankBy, maxGames } = challenge
  const players: Row[] = challenge.players
  const isTft = challenge.game === 'tft'
  // En équipes, la vue des équipes a ses propres remarques.
  const isTeamed = challenge.teamSize !== null
  const cut = useSetCut(challenge)
  const unranked = players.filter(({ rank }) => !rank)
  const full = players.filter(({ isFull }) => isFull)
  const isDone = statusOf(challenge) === 'done'
  const breaker = (row: Row) =>
    isTft ? decimal(row.average ?? 0) : percent(winrate(row))
  const names = new Intl.ListFormat(locale)
  return (
    <>
      {cut && (
        <Banner title={t.tft.newSet(day(cut.at))}>{t.tft.newSetText}</Banner>
      )}
      {unranked.length > 0 && !(isDone || isTeamed) && challenge.readAt && (
        <p className="m-0 text-muted text-nav">
          {t.challenge.unranked(
            names.format(unranked.map(nameOf)),
            unranked.length > 1,
          )}
        </p>
      )}
      {!isDone &&
        full.map((row) => (
          <Banner key={row.id} title={t.challenge.full(nameOf(row), maxGames)}>
            {t.challenge.fullText}
          </Banner>
        ))}
      {!isFresh &&
        !isTeamed &&
        tie(players, (row) => scoreBy(row, rankBy)).map(
          ({ first, second, isPerfect }) => (
            <Banner
              key={second.id}
              title={t.challenge.tie(nameOf(first), nameOf(second))}
            >
              {rankBy === 'final'
                ? t.challenge.tieFinal
                : t.challenge.tieProgress}{' '}
              {isPerfect
                ? (isTft ? t.tft : t.challenge).tiePerfect
                : (isTft ? t.tft : t.challenge).tieBroken(
                    nameOf(first),
                    breaker(first),
                    nameOf(second),
                    breaker(second),
                  )}
            </Banner>
          ),
        )}
    </>
  )
}

/** Une courbe par joueur, ou par équipe. */
function Curve({
  challenge,
  isFresh,
}: {
  challenge: Challenge
  isFresh: boolean
}) {
  const { t } = useLanguage()
  const me = useMe()
  const cut = useSetCut(challenge)
  const { rankBy, teams, teamSize } = challenge
  const players: Racer[] = challenge.players
  const mine = mineOf(players, me?.id)
  const frame = {
    cut,
    empty: isFresh ? t.challenge.curveEmpty : undefined,
    from: new Date(challenge.startsAt).getTime(),
    to: new Date(challenge.endsAt).getTime(),
  }
  if (teamSize === null) {
    return (
      <>
        <SectionTitle>{t.challenge.curve}</SectionTitle>
        <RankCurve
          {...frame}
          meId={mine?.id}
          players={players}
          rivalId={duelOf(players, rankBy, me?.id)?.left.id}
        />
      </>
    )
  }
  const squads = squadsOf(teams, players)
  return (
    <>
      <SectionTitle>
        {rankBy === 'final' ? t.teams.curveRank : t.teams.curve}
      </SectionTitle>
      <TeamCurve
        {...frame}
        meId={mine?.teamId ?? undefined}
        rankBy={rankBy}
        rivalId={teamDuel(squads, rankBy, mine?.teamId)?.left.id}
        squads={squads}
      />
    </>
  )
}

function RankingTab({
  challenge,
  status,
}: {
  challenge: Challenge
  status: Status
}) {
  const { t } = useLanguage()
  const me = useMe()
  const isTeamed = challenge.teamSize !== null
  const players: Racer[] = challenge.players
  const isFresh = players.every(({ games }) => games.length === 0)
  return (
    <>
      <Hero challenge={challenge} isFresh={isFresh} status={status} />
      <Page className={cn('lg:pt-7', isTeamed ? 'pt-5' : 'pt-0')}>
        <div className="flex flex-col gap-4">
          {isTeamed ? (
            <TeamView
              challenge={challenge}
              isFresh={isFresh}
              lines={linesOf(challenge)}
            />
          ) : (
            <Ranking
              challengeId={challenge.id}
              game={challenge.game}
              isDone={status === 'done'}
              maxGames={challenge.maxGames}
              meId={me?.id}
              rows={linesOf(challenge)}
            />
          )}
          <Remarks challenge={challenge} isFresh={isFresh} />
        </div>
        <LiveBlock rows={players} />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_448px] lg:gap-14">
          <section className="flex min-w-0 flex-col gap-3.5">
            <Curve challenge={challenge} isFresh={isFresh} />
          </section>
          <section className="flex flex-col gap-3.5">
            <SectionTitle>{t.challenge.last}</SectionTitle>
            {isFresh ? (
              <EmptyBox
                text={t.challenge.noGamesText}
                title={t.challenge.noGames}
              />
            ) : (
              <LastGames challenge={challenge} />
            )}
          </section>
        </div>
      </Page>
    </>
  )
}

/** Les inscrits et les places à prendre. */
function Entrants({ challenge }: { challenge: Challenge }) {
  const { t } = useLanguage()
  const rankName = useRankName()
  const me = useMe()
  const players: Row[] = challenge.players
  const count = playersOf(players).length
  const free = challenge.invite
    ? Array.from(
        { length: Math.max(0, SLOTS - players.length) },
        (_, index) => players.length + index + 1,
      )
    : []
  return (
    <section className="flex flex-col gap-3 max-lg:order-last">
      <h2 className="m-0 font-bold text-lead">{t.challenge.entered(count)}</h2>
      <ol className="m-0 list-none p-0">
        {players.map((player, index) => {
          const isMe = player.userId === me?.id
          return (
            <li
              className={cn(
                'flex min-h-[70px] items-center gap-3 border-line border-t-2 px-3 lg:px-5',
                isMe && 'bg-primary text-ground',
              )}
              key={player.id}
            >
              <span className="display w-8 text-[36px] leading-none lg:text-[40px]">
                {index + 1}
              </span>
              <Portrait row={player} size={44} />
              <span className="flex min-w-0 flex-col">
                <span className="display truncate text-[28px] leading-[34px] lg:text-[34px]">
                  {player.displayName}
                </span>
                <Alias row={player} />
              </span>
              {isMe && <MeTag isFlat />}
              <span className="ml-auto flex items-center gap-3">
                <RankCrest tier={player.rank?.tier ?? null} />
                <span className="flex flex-col">
                  <span className="num text-[22px] leading-6">
                    {player.rank ? rankName(player.rank) : t.account.unranked}
                  </span>
                  {player.rank && (
                    <span className="font-semibold text-sm">
                      {t.lp(player.rank.leaguePoints ?? 0)}
                    </span>
                  )}
                </span>
              </span>
            </li>
          )
        })}
        {free.map((slot) => (
          <li
            className="flex min-h-[70px] items-center gap-3 border-line border-t-2 px-3 text-muted lg:px-5"
            key={slot}
          >
            <span className="display w-8 text-[36px] leading-none lg:text-[40px]">
              {slot}
            </span>
            <span className="grid size-11 place-items-center border-2 border-line border-dashed">
              <Plus aria-hidden size={20} />
            </span>
            <span className="font-semibold">{t.challenge.slot}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Upcoming({ challenge, now }: { challenge: Challenge; now: number }) {
  const { t } = useLanguage()
  const { left } = useDates()
  const { invite } = challenge
  const isTeamed = challenge.teamSize !== null
  const count = playersOf<Row>(challenge.players).length
  const text = () => {
    if (isTeamed) {
      return t.teams.inviteText
    }
    return count < 2 ? t.challenge.aloneText : t.challenge.moreText
  }
  return (
    <Page className="pt-4">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)] lg:gap-20">
        {isTeamed ? (
          <TeamSlots challenge={challenge} />
        ) : (
          <Entrants challenge={challenge} />
        )}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col">
            <Note className="font-bold" icon={Calendar}>
              {t.challenge.before}
            </Note>
            <span className="num text-[48px] leading-[56px]">
              {left(challenge.startsAt, now)}
            </span>
          </div>
          {invite && (
            <>
              <h2 className="display m-0 text-[44px] leading-[42px] lg:text-[60px] lg:leading-[58px]">
                {count < 2 ? t.challenge.alone : t.challenge.inviteSomeone}
              </h2>
              <p className="m-0">{text()}</p>
              <InvitePlayersButton
                challenge={challenge}
                className="lg:self-start"
              >
                {t.invitations.invite}
              </InvitePlayersButton>
              <InviteLink invite={invite} />
            </>
          )}
        </div>
      </div>
    </Page>
  )
}

function Leave({ challenge }: { challenge: Challenge }) {
  const { t, errorText } = useLanguage()
  const me = useMe()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const leave = useMutation({
    mutationFn: () =>
      api(`/challenges/${challenge.id}/participants/${me?.id}`, 'DELETE'),
    onSuccess: async () => {
      await navigate({ to: '/defis' })
      refresh('challenges')
      refresh('riot')
      toast(t.challenge.left)
    },
    onError: (error) => toast(errorText(error), 'error'),
  })
  if (challenge.isOwner) {
    return null
  }
  return (
    <Page className="pt-0 pb-8 lg:pt-0 lg:pb-10">
      <Button
        className="-ml-4 self-start text-muted"
        onClick={() => setIsOpen(true)}
        pending={leave.isPending && t.sending}
        size="sm"
        variant="ghost"
      >
        <LogOut aria-hidden />
        {t.challenge.leave}
      </Button>
      <Confirm
        cancel={t.cancel}
        confirm={t.challenge.leave}
        danger
        onClose={() => setIsOpen(false)}
        onConfirm={() => leave.mutate()}
        open={isOpen}
        text={t.challenge.leaveText}
        title={t.challenge.leaveAsk}
      />
    </Page>
  )
}

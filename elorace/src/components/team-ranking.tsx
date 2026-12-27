import { Link } from '@tanstack/react-router'
import { cn } from '@zychid/ui/cn'
import { RankCrest } from '@zychid/ui/data'
import { useReorder } from '@zychid/ui/motion'
import { useRankName } from '@zychid/ui/site/riot-account'
import { ChevronDown } from 'lucide-react'

import type { Racer, RankBy } from '../api'
import { sum, winrate } from '../challenge'
import { useLanguage } from '../i18n'
import { fullRank, gamesToCount, type Squad } from '../teams'
import { useLists } from './lists'
import { LiveTag } from './live'
import { MeTag, Move, Portrait, placementsLeft, signed } from './ranking'
import { EmblemTile, GoneFace, MineTag, Shares, spanOf } from './team'
import { useDates } from './time'

/** Au-delà, les lignes se serrent et les joueurs tiennent sur une ligne. */
const CROWDED_TEAMS = 6
const CROWDED_MEMBERS = 4

const COLUMNS =
  'lg:grid lg:grid-cols-[48px_minmax(0,3fr)_96px_minmax(130px,1.5fr)_minmax(0,3fr)_64px_18px] lg:gap-x-4'

interface Props {
  squads: Squad<Racer>[]
  rankBy: RankBy
  maxGames: number
  /** Mon équipe et moi. */
  mine?: string | null
  meId?: string
  challengeId: string
  isDone: boolean
  /** Celle à montrer ouverte. */
  openId?: string
}

export function TeamRanking(props: Props) {
  const { t } = useLanguage()
  const { squads, rankBy, openId } = props
  const list = useReorder<HTMLOListElement>()
  const labels = [
    t.table.place,
    t.teams.team,
    t.table.move,
    rankBy === 'final' ? t.teams.averageLabel : t.teams.total,
    t.teams.shares,
    t.teams.played,
  ]
  return (
    <div className="max-lg:-mx-5">
      <div
        aria-hidden
        className={cn(
          'hidden px-5 pb-2.5 font-semibold text-muted text-sm',
          COLUMNS,
        )}
      >
        {labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <ol className="m-0 list-none p-0" ref={list}>
        {squads.map((squad) => (
          <TeamRow
            {...props}
            isOpen={squad.id === openId}
            key={squad.id}
            squad={squad}
          />
        ))}
      </ol>
    </div>
  )
}

/** Pourquoi l'équipe n'a pas de rang moyen. */
export const waitingOf = ({ members }: Squad<Racer>) =>
  members.filter(({ rank }) => !rank)

function TeamRow({
  squad,
  isOpen,
  ...props
}: Props & { squad: Squad<Racer>; isOpen: boolean }) {
  const { t } = useLanguage()
  const { squads, rankBy, mine, isDone } = props
  const isMine = squad.id === mine
  const isCrowded = squads.length > CROWDED_TEAMS
  const isFinal = rankBy === 'final'
  const span = spanOf(squads)
  const played = sum(squad.members, ({ games }) => games.length)
  const soft = isMine ? '' : 'text-muted'
  // Ouverte, l'équipe montre l'étiquette à côté du joueur.
  const live = squad.members.some((player) => player.live) && (
    <LiveTag className="group-open:hidden" isShort />
  )
  return (
    <li className="border-line border-t-2">
      <details className="group" open={isOpen}>
        <summary
          className={cn(
            'flex items-center gap-2.5 px-5',
            COLUMNS,
            isCrowded ? 'min-h-12 lg:min-h-16' : 'min-h-[68px] lg:min-h-[88px]',
            isMine ? 'on-flat bg-primary text-ground' : 'lg:hover:bg-surface',
          )}
        >
          <span
            className={cn(
              'display shrink-0 leading-none lg:text-[48px]',
              isCrowded ? 'w-6 text-[28px]' : 'w-7 text-[40px]',
            )}
          >
            {squad.place ?? '–'}
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-2.5 lg:gap-3">
            <EmblemTile
              className={cn(
                isCrowded ? 'max-lg:size-[30px]!' : 'max-lg:size-11!',
              )}
              emblem={squad.emblem}
              size={48}
              tone={isMine ? 'flat' : 'plain'}
            />
            <span className="flex min-w-0 flex-col">
              <span
                className={cn(
                  'display truncate lg:text-[34px] lg:leading-[38px]',
                  isCrowded
                    ? 'text-[24px] leading-[26px]'
                    : 'text-[28px] leading-[30px]',
                )}
              >
                {squad.name}
              </span>
              {!isCrowded && (
                <span className="flex items-center gap-1.5 lg:hidden">
                  {isFinal ? (
                    <AverageText isMine={isMine} squad={squad} />
                  ) : (
                    <Move isDone={isDone} isMe={isMine} row={squad} />
                  )}
                  {live}
                </span>
              )}
            </span>
            {live && (
              <span className={cn('flex', !isCrowded && 'max-lg:hidden')}>
                {live}
              </span>
            )}
            {isMine && (
              <span className="max-xl:hidden">
                <MineTag isFlat />
              </span>
            )}
          </span>
          <span className="max-lg:hidden">
            <Move isDone={isDone} isMe={isMine} row={squad} />
          </span>
          <Score
            isCrowded={isCrowded}
            isMine={isMine}
            rankBy={rankBy}
            squad={squad}
          />
          <span className="max-lg:hidden">
            <Shares isFlat={isMine} members={squad.members} span={span} />
          </span>
          <span className="flex flex-col max-lg:hidden">
            <span className="num text-[26px] leading-7">{played}</span>
            <span className={cn('font-semibold text-sm', soft)}>
              {t.teams.playedOf(played)}
            </span>
          </span>
          <ChevronDown
            aria-hidden
            className="shrink-0 transition-transform duration-200 group-open:rotate-180"
            size={18}
          />
        </summary>
        <div className="flex flex-col gap-3 bg-surface px-5 pt-2 pb-5">
          <span className="lg:hidden">
            <Shares members={squad.members} span={span} />
          </span>
          <Members {...props} squad={squad} />
        </div>
      </details>
    </li>
  )
}

/** Le total de LP, ou le rang moyen avec son écusson. */
function Score({
  squad,
  rankBy,
  isMine,
  isCrowded,
}: {
  squad: Squad<Racer>
  rankBy: RankBy
  isMine: boolean
  isCrowded: boolean
}) {
  const { t } = useLanguage()
  const soft = isMine ? '' : 'text-muted'
  return rankBy === 'final' ? (
    <span className="flex items-center gap-3">
      <RankCrest
        tier={
          squad.points === null || squad.place === null
            ? null
            : fullRank(squad.points).tier
        }
      />
      <span className="max-lg:hidden">
        <AverageText isMine={isMine} isTall squad={squad} />
      </span>
    </span>
  ) : (
    <span className="num flex shrink-0 items-center gap-2.5 text-[26px] lg:text-[30px]">
      {isCrowded && (
        <span className={cn('font-sans font-semibold text-xs lg:hidden', soft)}>
          {t.players(squad.members.length)}
        </span>
      )}
      <span>
        {signed(squad.total)}
        <span className="max-lg:hidden"> LP</span>
      </span>
    </span>
  )
}

/** « Argent I, 26 LP en moyenne », ou qui manque pour y arriver. */
function AverageText({
  squad,
  isMine,
  isTall,
}: {
  squad: Squad<Racer>
  isMine: boolean
  isTall?: boolean
}) {
  const { t, list } = useLists()
  const rankName = useRankName()
  const waiting = waitingOf(squad)
  const soft = cn(
    'block font-semibold text-xs lg:text-sm',
    !isMine && 'text-muted',
  )
  if (squad.points === null || squad.place === null) {
    return (
      <span className={soft}>
        {waiting.length
          ? t.teams.waitingFor(list(waiting), waiting.length > 1)
          : t.teams.noneCounted}
      </span>
    )
  }
  const rank = fullRank(squad.points)
  const lp = rank.leaguePoints ?? 0
  return isTall ? (
    <span className="flex flex-col">
      <span className="num text-[24px] leading-[26px]">{rankName(rank)}</span>
      <span className={soft}>{t.teams.average(t.lp(lp))}</span>
    </span>
  ) : (
    <span className={soft}>{t.teams.rankAverage(rankName(rank), lp)}</span>
  )
}

function Members({
  squad,
  rankBy,
  maxGames,
  meId,
  challengeId,
  isDone,
}: Omit<Props, 'squads'> & { squad: Squad<Racer> }) {
  const { t } = useLanguage()
  const { day } = useDates()
  const { members, gone, counted, name } = squad
  const isCrowded = members.length > CROWDED_MEMBERS
  const last = members.at(-1)
  return (
    <>
      <ul
        aria-label={t.teams.details(name)}
        className="m-0 grid list-none grid-cols-1 gap-x-10 p-0 lg:grid-cols-2"
      >
        {members.map((player) => (
          <Member
            challengeId={challengeId}
            isCompact={isCrowded}
            isMe={player.userId === meId}
            left={
              rankBy === 'final' && !isDone && !counted.includes(player.userId)
                ? gamesToCount(maxGames) - player.games.length
                : 0
            }
            key={player.id}
            player={player}
          />
        ))}
        {gone.map(({ id, displayName, at }) => (
          <li
            className="flex min-h-[62px] items-center gap-2.5 border-line border-t-2"
            key={`${id}${at}`}
          >
            <GoneFace name={displayName} />
            <span className="flex min-w-0 flex-col text-muted">
              <span className="truncate font-bold text-nav">{displayName}</span>
              <span className="font-semibold text-xs">
                {t.teams.goneOn(day(at))}
              </span>
            </span>
          </li>
        ))}
        {members.length === 0 && gone.length === 0 && (
          <li className="py-3 font-semibold text-muted text-nav">
            {t.teams.empty}
          </li>
        )}
      </ul>
      {last?.gain && last.gain < 0 ? (
        <Remark>{t.teams.minus(last.displayName, -last.gain)}</Remark>
      ) : null}
      {gone.map(({ id, displayName, at }) => (
        <Remark key={`${id}${at}`}>
          {t.teams.goneText(name, displayName)}
        </Remark>
      ))}
    </>
  )
}

const Remark = ({ children }: { children: string }) => (
  <p className="m-0 max-w-[640px] text-muted text-nav">{children}</p>
)

function Member({
  player,
  challengeId,
  isMe,
  isCompact,
  left,
}: {
  player: Racer
  challengeId: string
  isMe: boolean
  isCompact: boolean
  /** Parties à jouer avant d'entrer dans la moyenne. */
  left: number
}) {
  const { t, percent } = useLanguage()
  const rankName = useRankName()
  const { games, rank, gain, wins, losses } = player
  const record = games.length
    ? `${wins} / ${losses}, ${percent(winrate(player))}`
    : t.table.noGame
  return (
    <li
      className={cn(
        'relative flex items-center gap-2.5 border-line border-t-2 hover:bg-raised',
        isCompact ? 'min-h-11' : 'min-h-[62px]',
      )}
    >
      {!isCompact && <Portrait row={player} size={44} />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-2">
          <Link
            className="truncate font-bold text-ink text-nav no-underline after:absolute after:inset-0"
            params={{ challengeId }}
            resetScroll={false}
            search={{ joueur: player.id }}
            to="/defis/$challengeId"
          >
            {player.displayName}
          </Link>
          {isMe && <MeTag />}
          {player.live && <LiveTag isShort />}
        </span>
        {!isCompact && (
          <span className="font-semibold text-muted text-xs">{record}</span>
        )}
        {rank && left > 0 && (
          <span className="font-semibold text-muted text-xs">
            {t.teams.toCount(left)}
          </span>
        )}
      </span>
      {!isCompact && (
        <>
          <RankCrest tier={rank?.tier ?? null} />
          <span className="flex flex-col">
            <span className="num text-[20px] leading-[22px]">
              {rank ? rankName(rank) : t.account.unranked}
            </span>
            <span className="font-semibold text-muted text-xs">
              {rank
                ? t.lp(rank.leaguePoints ?? 0)
                : t.teams.placements(placementsLeft(games.length))}
            </span>
          </span>
        </>
      )}
      <span
        className={cn(
          'num shrink-0 text-right text-[24px]',
          !isCompact && 'w-14',
          gain !== null && gain < 0 && 'text-loss',
        )}
      >
        {gain === null ? '–' : signed(gain)}
      </span>
    </li>
  )
}

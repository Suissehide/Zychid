import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Avatar, KeyFigure, Note, RankCrest } from '@zychid/ui/data'
import { useReorder } from '@zychid/ui/motion'
import { useChampions } from '@zychid/ui/site/champions'
import { useRankName } from '@zychid/ui/site/riot-account'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Flag,
  Minus,
} from 'lucide-react'
import type { CSSProperties } from 'react'

import type { GameId, Row, Team } from '../api'
import { mineOf, winrate } from '../challenge'
import { useLanguage } from '../i18n'
import { useFaces } from './faces'
import { LiveTag } from './live'
import { TeamLabel } from './team'
import { NamedTraits, Traits } from './tft'

export interface Line extends Row {
  played: number
  mains: number[]
  /** Sur TFT, à la place des champions. */
  traits: string[]
}

const CROWDED = 8
const HOT = 3
const PLACEMENTS = 5
/** Une colonne qu'un petit écran d'ordinateur n'a pas la place de montrer : la fiche du joueur la donne. */
const WIDE_ONLY = 'max-xl:hidden'

export const signed = (value: number) =>
  value > 0 ? `+${value}` : String(value).replace('-', '−')

/** Parties de placement restantes. */
// ponytail: compte les parties du défi ; celles jouées avant ne sont pas connues.
export const placementsLeft = (played: number) =>
  Math.max(1, PLACEMENTS - played)

export function Portrait({
  row,
  size,
}: {
  row: Pick<Row, 'displayName' | 'avatarUrl' | 'champion' | 'unit'>
  size: number
}) {
  const face = useFaces(Boolean(row.unit)).tile(row)
  return face ? (
    <ChampionImage
      {...face}
      className="shrink-0"
      style={{ width: size, height: size }}
    />
  ) : (
    <Avatar name={row.displayName} size={size} url={row.avatarUrl} />
  )
}

export const MeTag = ({ isFlat }: { isFlat?: boolean }) => {
  const { t } = useLanguage()
  return (
    <span
      className={cn(
        'shrink-0 px-2 font-bold font-sans text-xs leading-[22px]',
        isFlat ? 'bg-ground text-primary' : 'bg-primary text-ground',
      )}
    >
      {t.me}
    </span>
  )
}

export function Move({
  row,
  isMe,
  isDone,
  isShort,
}: {
  row: Pick<Row, 'move'>
  isMe: boolean
  isDone: boolean
  /** L'icône seule : le mot reste lu à voix haute. */
  isShort?: boolean
}) {
  const { t } = useLanguage()
  if (isDone) {
    return <span className="font-semibold text-xs">{t.table.final}</span>
  }
  const [icon, text, tone] =
    row.move > 0
      ? ([ArrowUp, t.table.up(row.move), 'text-ok'] as const)
      : row.move < 0
        ? ([ArrowDown, t.table.down(-row.move), 'text-loss'] as const)
        : ([Minus, t.table.stable, 'text-muted'] as const)
  return (
    <Note
      className={cn(
        'shrink-0 whitespace-nowrap text-xs lg:text-sm',
        !isMe && tone,
      )}
      icon={icon}
    >
      {isShort ? <span className="sr-only">{text}</span> : text}
    </Note>
  )
}

interface Props {
  game: GameId
  rows: Line[]
  maxGames: number
  meId?: string
  isDone?: boolean
  /** Sans défi, l'exemple de l'accueil : les noms ne mènent nulle part. */
  challengeId?: string
  /** En équipes : la colonne de l'équipe remplace l'évolution et les champions. */
  teams?: Team[]
}

export function Ranking(props: Props) {
  const { t } = useLanguage()
  const list = useReorder<HTMLUListElement>()
  const isCrowded = props.rows.length > CROWDED
  const isFresh = props.rows.every(({ played }) => played === 0)
  const mine = mineOf(props.rows, props.meId)?.teamId
  const teamOf = ({ teamId }: Row) => {
    const team = props.teams?.find(({ id }) => id === teamId)
    return team && { team, isMine: teamId === mine }
  }
  const shared = { ...props, isCrowded, isFresh, teamOf }
  return (
    <>
      <Table {...shared} />
      {props.game === 'tft' && (
        <span className="pt-3 font-semibold text-muted text-sm lg:hidden">
          {t.tft.place}
        </span>
      )}
      <ul className="-mx-5 m-0 list-none p-0 lg:hidden" ref={list}>
        {props.rows.map((row) => (
          <MobileRow {...shared} key={row.id} row={row} />
        ))}
      </ul>
    </>
  )
}

interface Shared extends Props {
  isCrowded: boolean
  isFresh: boolean
  /** Rien en solo, ou sans équipe. */
  teamOf: (row: Row) => { team: Team; isMine: boolean } | undefined
}

const MateTag = ({ isMate }: { isMate: boolean }) => {
  const { t } = useLanguage()
  return (
    isMate && (
      <span className="shrink-0 font-bold font-sans text-primary text-xs">
        {t.teams.mine}
      </span>
    )
  )
}

function TeamOf({
  row,
  teamOf,
  isMe,
  isTight,
}: Pick<Shared, 'teamOf'> & {
  row: Row
  isMe: boolean
  isTight?: boolean
}) {
  const found = teamOf(row)
  return found && <TeamLabel {...found} isFlat={isMe} isTight={isTight} />
}

function RankCell({ row, isMe }: { row: Line; isMe: boolean }) {
  const { t } = useLanguage()
  const rankName = useRankName()
  const soft = isMe ? '' : 'text-muted'
  return (
    <span className="flex items-center gap-3">
      <RankCrest tier={row.rank?.tier ?? null} />
      <span className="flex flex-col">
        <span className="num text-[22px] leading-6 lg:text-[24px] lg:leading-[26px]">
          {row.rank ? rankName(row.rank) : t.account.unranked}
        </span>
        <span className={cn('font-semibold text-sm', soft)}>
          {row.rank
            ? t.lp(row.rank.leaguePoints ?? 0)
            : t.table.placements(placementsLeft(row.played))}
        </span>
      </span>
    </span>
  )
}

function Mains({ ids, size }: { ids: number[]; size: string }) {
  const { name, tile } = useChampions()
  return (
    <span className="flex gap-1">
      {ids.map((id) => (
        <span key={id} title={name(id)}>
          <ChampionImage className={size} name={name(id)} src={tile(id)} />
          <span className="sr-only">{name(id)}</span>
        </span>
      ))}
    </span>
  )
}

/** Largeurs en %, d'abord pour un petit écran d'ordinateur, puis pour un grand. */
function useColumns({ maxGames, isFresh, game, rows, teams }: Shared) {
  const { t } = useLanguage()
  const isTft = game === 'tft'
  const withTraits = rows.some(({ traits }) => traits.length > 0)
  const isPlain = isFresh || Boolean(teams)
  return [
    ['place', t.table.place, 7, 6],
    ['player', t.table.player, isTft ? 24 : 26, isTft ? 22 : 24],
    ...(teams ? [['team', t.teams.team, 17, 17] as const] : []),
    ...(isPlain
      ? []
      : [['move', t.table.move, isTft ? 12 : 13, 14.5] as const]),
    ['rank', isFresh ? t.table.start : t.table.rank, isTft ? 17 : 18, 14],
    ['gain', t.table.gain, isTft ? 10 : 11, 9],
    ...(isTft
      ? ([
          ['record', t.tft.top4, 12, 11],
          ['average', t.tft.average, 9, 9],
          ['games', t.table.games(maxGames), 9, 9],
          ...(withTraits ? [['traits', t.tft.traits, 0, 7] as const] : []),
        ] as const)
      : ([
          ['record', t.table.record, 14, 11.5],
          ['games', t.table.games(maxGames), 11, 10],
          ...(isPlain ? [] : [['mains', t.table.mains, 0, 11] as const]),
        ] as const)),
  ] as const
}

function Table(props: Shared) {
  const columns = useColumns(props)
  const body = useReorder<HTMLTableSectionElement>()
  return (
    <table className="hidden w-full table-fixed border-collapse text-left lg:table">
      <thead className="text-muted text-sm">
        <tr>
          {columns.map(([key, label, narrow, wide]) => (
            <th
              className={cn(
                'w-(--narrow) pr-3 pb-2.5 font-semibold first:pl-5 xl:w-(--wide)',
                narrow === 0 && WIDE_ONLY,
              )}
              key={key}
              scope="col"
              style={
                {
                  '--narrow': `${narrow}%`,
                  '--wide': `${wide}%`,
                } as CSSProperties
              }
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody ref={body}>
        {props.rows.map((row) => (
          <TableRow {...props} key={row.id} row={row} />
        ))}
      </tbody>
    </table>
  )
}

/** Sur TFT, le top 4 puis la place moyenne. */
function TftRecord({ row, soft }: { row: Line; soft: string }) {
  const { t, percent, decimal } = useLanguage()
  return (
    <>
      <td>
        {row.played === 0 ? (
          <span className={cn('font-semibold text-nav', soft)}>
            {t.table.noGame}
          </span>
        ) : (
          <span className="flex flex-col">
            <span className="num text-[24px] leading-[26px]">
              {t.tft.outOf(row.wins, row.played)}
            </span>
            <span className={cn('font-semibold text-sm', soft)}>
              {t.tft.rate(percent(winrate(row)))}
            </span>
          </span>
        )}
      </td>
      <td className="num text-[26px]">
        {row.average === null ? '–' : decimal(row.average)}
      </td>
    </>
  )
}

function Record({ row, soft }: { row: Line; soft: string }) {
  const { t, percent } = useLanguage()
  return row.played === 0 ? (
    <span className={cn('font-semibold text-nav', soft)}>{t.table.noGame}</span>
  ) : (
    <span className="flex flex-col">
      <span className="num text-[24px] leading-[26px]">
        {row.wins} / {row.losses}
      </span>
      <span className={cn('font-semibold text-sm', soft)}>
        {t.table.winrate(percent(winrate(row)))}
      </span>
    </span>
  )
}

/** Ce qui a changé depuis la veille, absent tant que personne n'a joué. */
function MoveCell({
  game,
  row,
  isMe,
  isDone,
}: {
  game: GameId
  row: Line
  isMe: boolean
  isDone: boolean
}) {
  const { t } = useLanguage()
  return (
    <span className="flex flex-col items-start">
      <Move isDone={isDone} isMe={isMe} row={row} />
      {row.streak >= HOT && !isDone && (
        <Note className={cn(!isMe && 'text-win')} icon={Flag}>
          <span className="whitespace-nowrap xl:hidden">
            {t.table.fireShort(row.streak)}
          </span>
          <span className="max-xl:hidden">
            {(game === 'tft' ? t.tft : t.table).fire(row.streak)}
          </span>
        </Note>
      )}
    </span>
  )
}

const gainText = (gain: number | null, isFresh: boolean, none: string) => {
  if (gain === null) {
    return '–'
  }
  return isFresh ? none : signed(gain)
}

function PlayerCell({
  row,
  isMe,
  isCrowded,
  challengeId,
  teamOf,
}: Shared & { row: Line; isMe: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <Portrait row={row} size={isCrowded ? 36 : 48} />
      <span className="flex min-w-0 flex-col">
        <PlayerName
          challengeId={challengeId}
          className={cn(
            'truncate',
            row.alias
              ? 'text-[28px] leading-[30px] xl:text-[30px]'
              : 'text-[28px] leading-[38px] xl:text-[34px]',
          )}
          row={row}
        />
        <Alias className={cn(!isMe && 'text-muted')} row={row} />
      </span>
      {isMe ? (
        challengeId && <MeTag isFlat />
      ) : (
        <span className="contents max-xl:hidden">
          <MateTag isMate={Boolean(teamOf(row)?.isMine)} />
        </span>
      )}
      {row.live && <LiveTag isShort />}
    </span>
  )
}

function TableRow(props: Shared & { row: Line }) {
  const {
    game,
    row,
    meId,
    isDone = false,
    challengeId,
    isCrowded,
    isFresh,
    teams,
    teamOf,
  } = props
  const { t } = useLanguage()
  const isMe = row.userId === meId
  const soft = isMe ? '' : 'text-muted'
  return (
    <tr
      className={cn(
        'relative border-line border-t-2',
        isCrowded ? 'h-14' : 'h-[76px]',
        isMe
          ? 'on-flat bg-primary text-ground'
          : challengeId && 'hover:bg-surface',
      )}
    >
      <td className="display pl-5 text-[44px] leading-none">
        {row.place ?? '–'}
      </td>
      <th className="pr-3" scope="row">
        <PlayerCell {...props} isMe={isMe} />
      </th>
      {teams && (
        <td className="pr-3">
          <TeamOf isMe={isMe} row={row} teamOf={teamOf} />
        </td>
      )}
      {!(isFresh || teams) && (
        <td>
          <MoveCell game={game} isDone={isDone} isMe={isMe} row={row} />
        </td>
      )}
      <td>
        <RankCell isMe={isMe} row={row} />
      </td>
      <td className="num text-[26px]">
        {gainText(row.gain, isFresh, t.lp(0))}
      </td>
      {game === 'tft' ? (
        <TftRecord row={row} soft={soft} />
      ) : (
        <td>
          <Record row={row} soft={soft} />
        </td>
      )}
      <td>
        <span className="flex flex-col">
          <span className="num text-[24px] leading-[26px]">{row.played}</span>
          {row.isFull && (
            <span className={cn('font-semibold text-sm', soft)}>
              {t.table.full}
            </span>
          )}
        </span>
      </td>
      {!(isFresh || teams) && game === 'lol' && (
        <td className={WIDE_ONLY}>
          <Mains ids={row.mains} size="size-[34px]" />
        </td>
      )}
      {row.traits.length > 0 && (
        <td className={WIDE_ONLY}>
          <Traits ids={row.traits} />
        </td>
      )}
    </tr>
  )
}

/** Toute la ligne mène à la fiche du joueur. */
const PlayerName = ({
  row,
  challengeId,
  className,
}: {
  row: Line
  challengeId?: string
  className: string
}) =>
  challengeId ? (
    <Link
      className={cn(
        'display text-inherit no-underline after:absolute after:inset-0',
        className,
      )}
      params={{ challengeId }}
      resetScroll={false}
      search={{ joueur: row.id }}
      to="/defis/$challengeId"
    >
      {row.displayName}
    </Link>
  ) : (
    <span className={cn('display', className)}>{row.displayName}</span>
  )

/** Le compte de la ligne, quand son joueur en engage plusieurs. */
export const Alias = ({
  row: { alias },
  className,
}: {
  row: Pick<Row, 'alias'>
  className?: string
}) =>
  alias && (
    <span className={cn('truncate font-semibold text-xs', className)}>
      {alias}
    </span>
  )

/** Mène aux stats du compte, sur le jeu du défi. */
export function ProfileButton({
  game,
  row: { userId, account },
}: Pick<Props, 'game'> & { row: Pick<Row, 'userId' | 'account'> }) {
  const { t } = useLanguage()
  return (
    <Button asChild size="sm">
      <Link
        params={{ playerId: userId }}
        search={{
          compte: account?.id,
          jeu: game === 'tft' ? 'tft' : undefined,
        }}
        to="/joueurs/$playerId"
      >
        {t.profile.see}
        <ArrowRight aria-hidden />
      </Link>
    </Button>
  )
}

function Details({
  game,
  row,
  maxGames,
  challengeId,
}: Pick<Props, 'game' | 'maxGames' | 'challengeId'> & { row: Line }) {
  const { t, decimal } = useLanguage()
  const isTft = game === 'tft'
  return (
    <div className="flex flex-col gap-4 bg-surface px-5 pt-3 pb-5">
      <div className="flex justify-between gap-3">
        <KeyFigure
          label={isTft ? t.tft.topsOf : t.table.recordOf}
          size="sm"
          value={`${row.wins} / ${isTft ? row.played : row.losses}`}
        />
        {row.average !== null && (
          <KeyFigure
            label={t.tft.averageOf}
            size="sm"
            value={decimal(row.average)}
          />
        )}
        <KeyFigure
          label={t.table.gamesOf(maxGames)}
          size="sm"
          value={row.played}
        />
        {row.streak !== 0 && !isTft && (
          <KeyFigure
            label={t.table.streakOf}
            size="sm"
            value={t.table.streak(row.streak)}
          />
        )}
      </div>
      {row.mains.length > 0 && (
        <div className="flex items-center gap-2 font-semibold text-muted text-sm">
          {t.table.mains}
          <Mains ids={row.mains} size="size-11" />
        </div>
      )}
      {row.traits.length > 0 && (
        <div className="flex flex-col gap-2 font-semibold text-sm">
          <span className="text-muted">{t.tft.mainTraits}</span>
          <NamedTraits ids={row.traits} />
        </div>
      )}
      {challengeId && (
        <Button asChild size="sm" variant="secondary">
          <Link
            params={{ challengeId }}
            resetScroll={false}
            search={{ joueur: row.id }}
            to="/defis/$challengeId"
          >
            {t.profile.seeGames}
          </Link>
        </Button>
      )}
      {challengeId && <ProfileButton game={game} row={row} />}
    </div>
  )
}

/** Sur téléphone, un pseudo long rapetisse avant d'être coupé. */
const nameSize = ({ displayName }: Line) =>
  displayName.length > 6 ? 'text-[20px]' : 'text-[28px]'

/** Sous le nom : l'équipe en équipes, l'évolution en solo. */
function MobileNote({
  row,
  isMe,
  isCrowded,
  isFresh,
  isDone = false,
  teams,
  teamOf,
}: Shared & { row: Line; isMe: boolean }) {
  const { t } = useLanguage()
  if (teams) {
    return (
      <span className="flex items-center gap-1.5">
        <TeamOf isMe={isMe} isTight row={row} teamOf={teamOf} />
        {row.live && <LiveTag className="min-w-0 shrink" isShort />}
      </span>
    )
  }
  if (isCrowded) {
    return null
  }
  return isFresh ? (
    <span className="flex items-center gap-1.5">
      <span
        className={cn(
          'font-semibold text-xs',
          !isMe && 'text-muted',
          row.live && 'sr-only',
        )}
      >
        {t.table.atStart}
      </span>
      {row.live && <LiveTag className="min-w-0 shrink" isShort />}
    </span>
  ) : (
    <span className="flex items-center gap-1.5">
      <Move isDone={isDone} isMe={isMe} isShort={Boolean(row.live)} row={row} />
      {row.live && <LiveTag className="min-w-0 shrink" isShort />}
    </span>
  )
}

function MobileRow(props: Shared & { row: Line }) {
  const { game, row, meId, maxGames, isCrowded, isFresh, challengeId, teams } =
    props
  const { t } = useLanguage()
  const rankName = useRankName()
  const isMe = row.userId === meId
  const soft = isMe ? '' : 'text-muted'
  return (
    <li className="border-line border-t-2">
      <details className="group">
        <summary
          className={cn(
            'flex items-center gap-2.5 px-5',
            isCrowded ? 'min-h-12' : 'min-h-[68px]',
            isMe && 'on-flat bg-primary text-ground',
          )}
        >
          <span
            className={cn(
              'display shrink-0',
              isCrowded ? 'w-8 text-[28px]' : 'w-6 text-[36px]',
            )}
          >
            {row.place ?? '–'}
          </span>
          {!isCrowded && <Portrait row={row} size={44} />}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex items-center gap-2">
              <span
                className={
                  isCrowded
                    ? 'truncate font-bold text-nav'
                    : cn('display truncate', nameSize(row), 'leading-[30px]')
                }
              >
                {row.displayName}
              </span>
              {isCrowded && !teams && row.live && <LiveTag isShort />}
            </span>
            <Alias className={soft} row={row} />
            <MobileNote {...props} isMe={isMe} />
          </span>
          <RankCrest size={28} tier={row.rank?.tier ?? null} />
          <span className="flex shrink-0 flex-col">
            <span className="num text-[20px] leading-[22px]">
              {row.rank ? rankName(row.rank) : t.account.unranked}
            </span>
            <span className={cn('font-semibold text-xs', soft)}>
              {row.rank
                ? t.lp(row.rank.leaguePoints ?? 0)
                : t.games(row.played)}
            </span>
          </span>
          {row.gain !== null && !isFresh && (
            <span
              className={cn(
                'num w-11 shrink-0 text-right text-[20px]',
                isCrowded && 'max-[359px]:hidden',
              )}
            >
              {signed(row.gain)}
            </span>
          )}
          <ChevronDown
            aria-hidden
            className="transition-transform duration-200 group-open:rotate-180"
            size={18}
          />
        </summary>
        <Details
          challengeId={challengeId}
          game={game}
          maxGames={maxGames}
          row={row}
        />
      </details>
    </li>
  )
}

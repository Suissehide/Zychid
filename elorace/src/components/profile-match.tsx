import { useQueries, useQuery } from '@tanstack/react-query'
import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Note } from '@zychid/ui/data'
import { EmptyState } from '@zychid/ui/feedback'
import { Bar } from '@zychid/ui/figures'
import { SectionTitle } from '@zychid/ui/layout'
import { Unfold } from '@zychid/ui/motion'
import { queries as common } from '@zychid/ui/site/api'
import { useChampions } from '@zychid/ui/site/champions'
import { ChevronDown, Flag, RotateCcw, Swords, X } from 'lucide-react'
import { useState } from 'react'

import { type MatchPlayer, type ProfileGame, queries } from '../api'
import { sum } from '../challenge'
import { useLanguage } from '../i18n'
import { inQueue, ratioOf } from '../profile'
import { scoreOf } from './games'
import { useNumbers } from './profile-parts'
import { signed } from './ranking'

const FILTERS = ['all', 'solo', 'flex', 'normal'] as const
const MORE = 10
/** Parties dont on demande les dix joueurs d'un coup. */
const CHUNK = 5

/** Les joueurs de chaque partie affichée, demandés par petits paquets. */
function usePlayers(accountId: string, games: ProfileGame[]) {
  const chunks = Array.from(
    { length: Math.ceil(games.length / CHUNK) },
    (_, index) =>
      games
        .slice(index * CHUNK, (index + 1) * CHUNK)
        .map(({ matchId }) => matchId),
  )
  return useQueries({
    queries: chunks.map((ids) => queries.matches(accountId, ids)),
    combine: (results) =>
      new Map(
        results.flatMap(
          ({ data }) =>
            data?.map(({ matchId, players }) => [matchId, players] as const) ??
            [],
        ),
      ),
  })
}

/** Ses parties, avec un filtre par file. */
export function Matches({
  accountId,
  games,
  first,
}: {
  accountId: string
  games: ProfileGame[]
  /** Combien en montrer au départ. */
  first: number
}) {
  const { t } = useLanguage()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all')
  const [count, setCount] = useState(first)
  const list = inQueue(games, filter === 'all' ? undefined : filter)
  const shown = list.slice(0, count)
  const players = usePlayers(accountId, shown)
  return (
    <section className="flex min-w-0 flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <SectionTitle>{t.profile.list}</SectionTitle>
        <fieldset className="m-0 flex border-0 p-0">
          <legend className="sr-only">{t.profile.queue}</legend>
          {FILTERS.map((one) => (
            <button
              aria-pressed={one === filter}
              className="min-h-11 border-0 bg-transparent px-3.5 font-bold text-muted text-sm hover:text-ink aria-pressed:bg-ink aria-pressed:text-ground"
              key={one}
              onClick={() => {
                setFilter(one)
                setCount(first)
              }}
              type="button"
            >
              {t.profile.filters[one]}
            </button>
          ))}
        </fieldset>
      </div>
      {list.length === 0 && (
        <EmptyState
          icon={<Swords size={40} />}
          text={t.profile.noneText}
          title={
            filter === 'all'
              ? t.profile.none
              : t.profile.noneIn(t.profile.queues[filter])
          }
        >
          {filter !== 'all' && games.length > 0 && (
            <Button onClick={() => setFilter('all')} variant="secondary">
              {t.profile.allQueues}
            </Button>
          )}
        </EmptyState>
      )}
      <ul className="@container m-0 flex list-none flex-col gap-2.5 p-0">
        {shown.map((game) => (
          <MatchRow
            game={game}
            key={game.matchId}
            players={players.get(game.matchId)}
          />
        ))}
      </ul>
      {list.length > count && (
        <Button
          block
          onClick={() => setCount(count + MORE)}
          variant="secondary"
        >
          {t.profile.more}
        </Button>
      )}
    </section>
  )
}

const outcomeOf = ({ remake, win }: ProfileGame) => {
  if (remake) {
    return { icon: RotateCcw, text: 'text-muted', border: 'border-muted' }
  }
  return win
    ? { icon: Flag, text: 'text-win', border: 'border-win' }
    : { icon: X, text: 'text-loss', border: 'border-loss' }
}

function MatchRow({
  game,
  players,
}: {
  game: ProfileGame
  players?: MatchPlayer[]
}) {
  const { t, ago } = useLanguage()
  const { name, tile } = useChampions()
  const [isOpen, setIsOpen] = useState(false)
  const { icon, text, border } = outcomeOf(game)
  const champion = name(game.championId)
  const minutes = Math.round(game.duration / 60)
  const result = game.win ? t.win : t.loss
  return (
    <li className={cn('border-l-6 bg-surface', border)}>
      {/* Sur une ligne large, les blocs du milieu deviennent des colonnes. */}
      <div className="relative grid grid-cols-[64px_minmax(0,1fr)_auto] items-start gap-x-3.5 gap-y-3 px-3.5 py-3.5 @min-[640px]:grid-cols-[124px_64px_minmax(90px,1fr)_124px_auto_auto_auto] @min-[640px]:items-center @min-[640px]:gap-x-4">
        <ChampionImage
          className="size-16 @min-[640px]:col-start-2 @min-[640px]:row-start-1"
          name={champion}
          src={tile(game.championId)}
        />
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 @min-[640px]:contents">
          <div className="contents @min-[640px]:col-start-1 @min-[640px]:row-start-1 @min-[640px]:flex @min-[640px]:flex-col">
            <Note className={cn('font-bold text-nav', text)} icon={icon}>
              {game.remake ? t.profile.remake : result}
            </Note>
            <span className="order-2 font-semibold text-sm @min-[640px]:order-none">
              {t.profile.queues[game.queue]}
            </span>
            <span className="ml-auto whitespace-nowrap text-muted text-xs @min-[640px]:ml-0">
              {ago(new Date(game.endedAt).toISOString())}
            </span>
            <span className="order-2 text-muted text-xs @min-[640px]:order-none">
              {t.minutes(minutes)}
            </span>
          </div>
          <Score game={game} />
          <Figures game={game} />
        </div>
        <Items ids={game.items} />
        {players && <Names players={players} seat={game.seat} />}
        <button
          aria-expanded={isOpen}
          aria-label={t.profile.details(champion)}
          className="col-start-3 row-start-1 -mr-2 grid size-8 place-items-center border-0 bg-transparent text-ink after:absolute after:inset-0 hover:bg-raised @min-[640px]:col-start-7 @min-[640px]:size-11"
          onClick={() => setIsOpen(!isOpen)}
          type="button"
        >
          <ChevronDown
            aria-hidden
            className={cn('transition-transform', isOpen && 'rotate-180')}
            size={22}
          />
        </button>
      </div>
      <Unfold open={isOpen && Boolean(players)}>
        {players && <Details players={players} seat={game.seat} />}
      </Unfold>
    </li>
  )
}

function Score({ game }: { game: ProfileGame }) {
  const { t } = useLanguage()
  const { ratio } = useNumbers()
  return (
    <div className="order-1 flex w-full flex-wrap items-baseline gap-x-2 @min-[640px]:order-none @min-[640px]:col-start-3 @min-[640px]:row-start-1 @min-[640px]:w-auto @min-[640px]:flex-col">
      <span className="num text-[28px] leading-9 @min-[640px]:text-[30px]">
        {scoreOf(game)}
      </span>
      <span className="whitespace-nowrap font-semibold text-muted text-xs @min-[640px]:text-sm">
        {t.profile.ratio(ratio(ratioOf(game)))}
      </span>
      {game.lp !== null && (
        <span
          className={cn(
            'whitespace-nowrap font-bold text-sm',
            game.lp < 0 ? 'text-loss' : 'text-win',
          )}
        >
          {signed(game.lp)} LP
        </span>
      )}
    </div>
  )
}

function Figures({ game }: { game: ProfileGame }) {
  const { t, decimal, percent } = useLanguage()
  const perMinute = game.cs / Math.max(1, game.duration / 60)
  return (
    <div className="order-3 flex w-full flex-wrap gap-x-2.5 text-muted text-sm @min-[640px]:order-none @min-[640px]:col-start-4 @min-[640px]:row-start-1 @min-[640px]:w-auto @min-[640px]:flex-col">
      <span className="w-full whitespace-nowrap font-semibold text-ink @min-[640px]:w-auto">
        {t.profile.csOf(game.cs, decimal(perMinute))}
      </span>
      <span className="whitespace-nowrap">
        {t.profile.shareOf(percent(game.share))}
      </span>
      <span className="whitespace-nowrap">
        {t.profile.visionOf(game.vision)}
      </span>
    </div>
  )
}

function Items({ ids }: { ids: number[] }) {
  const { t, locale } = useLanguage()
  const { data: items } = useQuery(queries.items)
  const { data: champions } = useQuery(common.champions)
  const slots = ids.map((id, slot) => ({
    slot,
    id,
    name: items?.find((item) => item.id === id)?.[locale] ?? '',
  }))
  return (
    <ul
      aria-label={t.profile.items}
      className="relative z-1 col-span-full m-0 grid w-fit list-none grid-cols-[repeat(6,32px)] gap-1 p-0 @min-[640px]:col-span-1 @min-[640px]:col-start-5 @min-[640px]:row-start-1 @min-[640px]:grid-cols-[repeat(3,32px)]"
    >
      {slots.map(({ slot, id, name }) =>
        id ? (
          <li key={slot} title={name}>
            <ChampionImage
              className="size-8"
              name={name}
              src={
                champions &&
                `https://ddragon.leagueoflegends.com/cdn/${champions.version}/img/item/${id}.png`
              }
            />
            <span className="sr-only">{name}</span>
          </li>
        ) : (
          <li
            aria-hidden
            className="size-8 border border-line bg-ground"
            key={slot}
          />
        ),
      )}
    </ul>
  )
}

const withSeat = (players: MatchPlayer[]) =>
  players.map((player, seat) => ({ ...player, seat }))

/** Son équipe d'abord, puis celle d'en face. */
const sidesOf = (players: MatchPlayer[], seat: number) => {
  const all = withSeat(players)
  const mine = players[seat]?.teamId
  return [
    all.filter(({ teamId }) => teamId === mine),
    all.filter(({ teamId }) => teamId !== mine),
  ] as const
}

/** Les dix pseudos, quand la ligne est assez large. */
function Names({ players, seat }: { players: MatchPlayer[]; seat: number }) {
  const { name, tile } = useChampions()
  return (
    <div className="col-start-6 row-start-1 hidden grid-cols-2 gap-x-3 @min-[840px]:grid">
      {sidesOf(players, seat).map((side, index) => (
        <ul
          className="m-0 flex w-[98px] list-none flex-col gap-0.5 p-0"
          key={index === 0 ? 'eux' : 'en-face'}
        >
          {side.map((one) => (
            <li
              className={cn(
                'flex items-center gap-1.5 text-xs leading-[18px]',
                one.seat === seat ? 'font-bold' : 'text-muted',
              )}
              key={one.seat}
            >
              <ChampionImage
                className="size-[18px] shrink-0"
                name={name(one.championId)}
                src={tile(one.championId)}
              />
              <span className="truncate">{one.name}</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  )
}

function Details({ players, seat }: { players: MatchPlayer[]; seat: number }) {
  const { t } = useLanguage()
  const [his, facing] = sidesOf(players, seat)
  const most = Math.max(1, ...players.map(({ damage }) => damage))
  return (
    <div className="flex flex-col gap-4 px-3.5 pb-4">
      <Side
        icon={his[0]?.win ? Flag : X}
        most={most}
        seat={seat}
        side={his}
        title={t.profile.his}
      />
      <Side
        icon={facing[0]?.win ? Flag : X}
        most={most}
        seat={seat}
        side={facing}
        title={t.profile.facing}
      />
      <span className="text-muted text-xs">{t.profile.damageNote}</span>
    </div>
  )
}

/** Seulement sur une ligne large : le reste tient sur un téléphone. */
const WIDE = 'hidden @min-[640px]:table-cell'

function Side({
  title,
  icon,
  side,
  seat,
  most,
}: {
  title: string
  icon: typeof Flag
  side: (MatchPlayer & { seat: number })[]
  seat: number
  /** Les plus gros dégâts de la partie : la barre pleine. */
  most: number
}) {
  const { t } = useLanguage()
  const { short } = useNumbers()
  const { name, tile } = useChampions()
  const { columns } = t.profile
  const isWon = icon === Flag
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <caption className="pb-2">
        <span className="flex items-center justify-between gap-3">
          <Note
            className={cn('font-bold', isWon ? 'text-win' : 'text-loss')}
            icon={icon}
          >
            {title}
          </Note>
          <span className="text-muted text-sm">
            {t.profile.teamTotals(
              sum(side, ({ kills }) => kills),
              short(sum(side, ({ gold }) => gold)),
            )}
          </span>
        </span>
      </caption>
      <thead>
        <tr className="h-7 text-muted text-xs *:font-semibold">
          <th className="w-[40%] @min-[640px]:w-[27%]">{columns.player}</th>
          <th className="w-[22%] @min-[640px]:w-[14%]">{columns.kda}</th>
          <th>{columns.damage}</th>
          <th className={cn(WIDE, 'w-[11%] pl-4')}>{columns.gold}</th>
          <th className={cn(WIDE, 'w-[8%]')}>{columns.cs}</th>
          <th className={cn(WIDE, 'w-[9%]')}>{columns.vision}</th>
        </tr>
      </thead>
      <tbody>
        {side.map((one) => {
          const isHim = one.seat === seat
          return (
            <tr
              className={cn(
                'h-12 border-line border-t',
                isHim && 'on-flat bg-primary text-ground',
              )}
              key={one.seat}
            >
              <th className="pr-2 pl-1.5" scope="row">
                <span className="flex items-center gap-2">
                  <ChampionImage
                    className="size-8 shrink-0"
                    name={name(one.championId)}
                    src={tile(one.championId)}
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-bold text-sm">
                      {one.name || name(one.championId)}
                    </span>
                    {one.role && (
                      <span
                        className={cn(
                          'font-medium text-xs',
                          !isHim && 'text-muted',
                        )}
                      >
                        {t.profile.role[one.role]}
                      </span>
                    )}
                  </span>
                </span>
              </th>
              <td className="num text-[20px]">{scoreOf(one)}</td>
              <td className="pr-1.5">
                <span className="flex flex-col gap-1 font-semibold text-sm @min-[640px]:flex-row @min-[640px]:items-center @min-[640px]:gap-2">
                  <span className="flex flex-1">
                    <Bar
                      className={
                        isHim ? 'bg-ground' : isWon ? 'bg-win' : 'bg-loss'
                      }
                      part={one.damage / most}
                    />
                  </span>
                  <span className="whitespace-nowrap text-right leading-4 @min-[640px]:w-14">
                    {short(one.damage)}
                  </span>
                </span>
              </td>
              <td className={cn(WIDE, 'pl-4 font-semibold text-sm')}>
                {short(one.gold)}
              </td>
              <td className={cn(WIDE, 'font-semibold text-sm')}>{one.cs}</td>
              <td className={cn(WIDE, 'font-semibold text-sm')}>
                {one.vision}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

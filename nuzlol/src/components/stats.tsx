import {
  ChampionImage,
  ChampionPortrait,
  type PortraitState,
} from '@zychid/ui/champion'
import { Note } from '@zychid/ui/data'
import { EmptyBox } from '@zychid/ui/feedback'
import { Bar, StatSection, TILES, Tile } from '@zychid/ui/figures'
import { useChampions } from '@zychid/ui/site/champions'
import {
  Clock,
  Crosshair,
  Dices,
  Flag,
  Flame,
  Gem,
  Skull,
  Swords,
  X,
} from 'lucide-react'
import { useMemo } from 'react'

import type { ChampionRow, Run } from '../api'
import { useLanguage } from '../i18n'
import { type RunStats, runStats } from '../stats'

export function Stats({ run }: { run: Run }) {
  const { t } = useLanguage()
  const stats = useMemo(() => runStats(run), [run])
  if (!stats) {
    return <EmptyBox text={t.stats.emptyText} title={t.stats.emptyTitle} />
  }
  return (
    <div className="flex flex-col gap-10 lg:gap-15">
      <Totals stats={stats} />
      <StatSection title={t.stats.byGame}>
        <div className="flex flex-col gap-3.5 [--chart:130px] lg:[--chart:185px]">
          <ByGame stats={stats} />
        </div>
      </StatSection>
      <StatSection title={t.stats.champions}>
        <ChampionTable champions={stats.champions} />
      </StatSection>
      <StatSection title={t.stats.awards}>
        <Awards stats={stats} />
      </StatSection>
      <div className="grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-2 lg:gap-y-15">
        <StatSection title={t.stats.alive}>
          <Alive stats={stats} />
        </StatSection>
        <StatSection title={t.stats.hours}>
          <Hours stats={stats} />
        </StatSection>
        {stats.nemeses.length > 0 && (
          <StatSection title={t.stats.nemesis}>
            <Nemeses stats={stats} />
          </StatSection>
        )}
        {run.past.length > 0 && (
          <StatSection title={t.stats.past}>
            <Past run={run} stats={stats} />
          </StatSection>
        )}
      </div>
      <StatSection title={t.stats.misc}>
        <Misc stats={stats} />
      </StatSection>
    </div>
  )
}

function Totals({ stats }: { stats: RunStats }) {
  const { t, decimal, percent } = useLanguage()
  const { name } = useChampions()
  const { won, total, missedBy } = stats.roulettes
  const missed = () => {
    if (total === 0) {
      return t.stats.noRoulette
    }
    return missedBy
      ? t.stats.missed(total - won, name(missedBy))
      : t.stats.noMiss
  }
  return (
    <div className={TILES}>
      <Tile
        className="text-win"
        icon={Flag}
        label={t.stats.winrate}
        text={t.stats.record(stats.wins, stats.losses)}
        value={percent(stats.winrate)}
      />
      <Tile
        icon={Swords}
        label={t.stats.kda}
        text={`${stats.kills} / ${stats.deaths} / ${stats.assists}`}
        value={decimal(stats.kda)}
      />
      <Tile
        className="text-primary"
        icon={Flame}
        label={t.stats.streak}
        text={t.stats.best(stats.bestStreak)}
        value={stats.streak}
      />
      <Tile
        icon={Dices}
        label={t.stats.roulettes}
        text={missed()}
        value={`${won}/${total}`}
      />
    </div>
  )
}

const scrollToEnd = (list: HTMLOListElement | null) => {
  if (list) {
    list.scrollLeft = list.scrollWidth
  }
}

function ByGame({ stats }: { stats: RunStats }) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const highest = Math.max(
    1,
    ...stats.games.map((game) => game.kills + game.assists),
  )
  const height = (value: number) => ({
    height: `calc(var(--chart) * ${value / highest})`,
  })
  const bars = 'flex h-[calc(var(--chart)+6px)] w-full flex-col justify-end'
  const figure = 'num text-[18px] leading-6 lg:text-[22px] lg:leading-7'
  return (
    <>
      <div className="flex gap-2 lg:gap-4">
        {/* Le nom des deux lignes de chiffres, avec leur dessin dans la barre. */}
        <div aria-hidden className="shrink-0 font-semibold text-sm">
          <div className="h-[calc(var(--chart)+6px)]" />
          <span className="flex h-6 items-center gap-1.5 lg:h-7">
            <span className="size-3 border-2 border-ink" />
            {t.stats.assists}
          </span>
          <span className="flex h-6 items-center gap-1.5 lg:h-7">
            <span className="size-3 bg-ink" />
            {t.stats.kills}
          </span>
        </div>
        <ol
          aria-label={t.stats.byGame}
          className="m-0 flex min-w-0 flex-1 list-none gap-[3px] overflow-x-auto p-0 lg:gap-4"
          // Un long run dépasse du téléphone : on arrive sur les dernières parties.
          ref={scrollToEnd}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: pour défiler au clavier.
          tabIndex={0}
        >
          {stats.games.map((game) => {
            const text = t.stats.gameBar(
              game.number ?? 0,
              name(game.championId),
              game.win ? t.game.win : t.game.loss,
              `${game.kills}/${game.deaths}/${game.assists}`,
            )
            return (
              <li
                aria-label={text}
                className={`flex min-w-6 max-w-24 flex-1 flex-col items-center ${game.win ? 'text-win' : 'text-loss'}`}
                key={game.matchId}
                title={text}
              >
                <span aria-hidden className={bars}>
                  {game.assists > 0 && (
                    <span
                      className="mb-0.5 shrink-0 border-2 border-current"
                      style={height(game.assists)}
                    />
                  )}
                  <span
                    className="shrink-0 bg-current"
                    style={height(game.kills)}
                  />
                </span>
                <span aria-hidden className={figure}>
                  {game.assists}
                </span>
                <span aria-hidden className={`${figure} text-ink`}>
                  {game.kills}
                </span>
                <ChampionImage
                  className="mt-1.5 aspect-square w-full max-w-10"
                  name={name(game.championId)}
                  src={tile(game.championId)}
                />
                <span
                  aria-hidden
                  className="num mt-1 text-[16px] text-muted leading-5"
                >
                  {game.number}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-1">
        <Note className="text-win" icon={Flag}>
          {t.game.win}
        </Note>
        <Note className="text-loss" icon={X}>
          {t.game.loss}
        </Note>
      </div>
    </>
  )
}

const STATES: Record<string, PortraitState> = { died: 'dead', left: 'left' }

export function ChampionTable({
  champions,
}: {
  champions: (ChampionRow & {
    fallen?: 'died' | 'left'
    /** Fois perdu, tous runs confondus ; une colonne de plus si c'est donné. */
    lost?: number
  })[]
}) {
  const { t, decimal, percent } = useLanguage()
  const hasLost = champions.some((one) => one.lost !== undefined)
  const columns = [
    ...Object.entries(t.stats.columns),
    ...(hasLost ? [['lost', t.career.lost]] : []),
  ]
  const widths = hasLost
    ? [20, 8, 21, 20, 7, 9, 8, 7]
    : [20, 8, 24, 21, 8, 10, 9]
  const { name, tile } = useChampions()
  const portrait = (one: (typeof champions)[number], size: number) => (
    <ChampionPortrait
      name={name(one.championId)}
      size={size}
      src={tile(one.championId)}
      state={STATES[one.fallen ?? ''] ?? 'alive'}
    />
  )
  return (
    <>
      <table className="hidden w-full table-fixed border-collapse text-left lg:table">
        <thead className="text-muted text-sm">
          <tr>
            {columns.map(([key, label], index) => (
              <th
                className="py-2 pr-3 font-semibold first:pl-5"
                key={key}
                scope="col"
                style={{ width: `${widths[index]}%` }}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {champions.map((one) => (
            <tr
              className="num h-[72px] border-line border-t-2 text-[26px]"
              key={one.championId}
            >
              <th className="pl-5" scope="row">
                <span className="flex items-center gap-3.5">
                  {portrait(one, 48)}
                  <span className="display text-[30px] leading-[30px]">
                    {name(one.championId)}
                  </span>
                </span>
              </th>
              <td>{one.games}</td>
              <td className="pr-6">
                <span className="flex items-center gap-3">
                  <Bar className="bg-win" part={one.winrate} />
                  <span className="shrink-0">{percent(one.winrate)}</span>
                </span>
              </td>
              <td>
                {[one.kills, one.deaths, one.assists].map(decimal).join(' / ')}
              </td>
              <td>{decimal(one.kda)}</td>
              <td>{decimal(one.cs)}</td>
              <td className="font-medium font-sans text-nav">
                {t.game.minutes(one.minutes)}
              </td>
              {hasLost && <td>{one.lost}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="m-0 list-none p-0 lg:hidden">
        {champions.map((one) => (
          <li
            className="flex items-center gap-3.5 border-line border-t-2 py-3"
            key={one.championId}
          >
            {portrait(one, 56)}
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="flex items-baseline justify-between">
                <span className="display text-[28px] leading-7">
                  {name(one.championId)}
                </span>
                <span className="num text-[26px] leading-7">
                  {percent(one.winrate)}
                </span>
              </span>
              <span className="flex">
                <Bar className="bg-win" part={one.winrate} />
              </span>
              <span className="flex justify-between gap-2 font-semibold text-muted text-xs">
                <span>{t.stats.record(one.wins, one.games - one.wins)}</span>
                <span>
                  {decimal(one.kda)} {t.stats.columns.kda}
                </span>
                <span>{decimal(one.cs)} CS/min</span>
                {hasLost && <span>{t.career.lostTimes(one.lost ?? 0)}</span>}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

function Awards({ stats }: { stats: RunStats }) {
  const { t, decimal } = useLanguage()
  const { name, tile } = useChampions()
  const { mvp, carry, dud, champions } = stats
  const awards = [
    mvp && {
      title: t.stats.mvp,
      id: mvp.championId,
      text: t.stats.mvpText(decimal(mvp.kda), mvp.games - mvp.wins),
    },
    carry && {
      title: t.stats.carry,
      id: carry.championId,
      text: t.stats.carryText(
        carry.kills,
        Boolean(
          champions.find((one) => one.championId === carry.championId)?.fallen,
        ),
      ),
    },
    dud &&
      dud.games > 1 && {
        title: t.stats.dud,
        id: dud.championId,
        text: t.stats.dudText(dud.games),
      },
  ].filter((award) => award !== undefined && award !== false)
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-3 lg:gap-4">
      {awards.map((award) => (
        <li
          className="flex gap-3.5 bg-surface md:flex-col lg:flex-row lg:gap-5"
          key={award.title}
        >
          <ChampionImage
            className="size-[96px] shrink-0 md:max-lg:w-full lg:size-[150px]"
            name={name(award.id)}
            src={tile(award.id)}
          />
          <div className="flex min-w-0 flex-col justify-center gap-0.5 py-2.5 pr-3.5 md:max-lg:pl-3.5">
            <span className="font-bold text-primary text-sm">
              {award.title}
            </span>
            <span className="display text-[30px] leading-[30px] lg:text-[38px] lg:leading-[38px]">
              {name(award.id)}
            </span>
            <span className="font-medium text-sm lg:text-nav">
              {award.text}
            </span>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Deux étiquettes plus proches que ça, en %, passent sur deux lignes. */
const CLOSE = 20

function Alive({ stats }: { stats: RunStats }) {
  const { t } = useLanguage()
  const { name } = useChampions()
  const points = stats.alive
  const games = points.length - 1
  const top = Math.max(5, ...points.map(({ count }) => count)) + 1
  const x = (index: number) => (index / (games + 1)) * 100
  const y = (count: number) => (1 - count / top) * 100
  const line = points
    .map(({ count }, index) => `H${x(index)}V${y(count)}`)
    .join('')
  const rows = { up: { at: -100, row: 0 }, down: { at: -100, row: 0 } }
  const labels = points.flatMap(({ count, changes }, index) =>
    changes.map(({ type, championId }) => {
      const side = type === 'captured' ? 'up' : 'down'
      const last = rows[side]
      last.row = x(index) - last.at < CLOSE ? (last.row + 1) % 3 : 0
      last.at = x(index)
      return { championId, type, side, row: last.row, index, count }
    }),
  )
  return (
    <div className="flex flex-col gap-1.5">
      <div
        aria-label={t.stats.aliveText(
          points[0]?.count ?? 0,
          points.at(-1)?.count ?? 0,
          games,
        )}
        className="relative ml-6 h-[150px]"
        role="img"
      >
        <svg
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
          <path
            className="stroke-line"
            d={`M0 ${y(5)}H100M0 100H100`}
            fill="none"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          <path
            className="stroke-primary"
            d={`M0 ${y(points[0]?.count ?? 0)}${line}H100`}
            fill="none"
            strokeWidth="5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {[5, 0].map((count) => (
          <span
            className="num absolute -left-6 -translate-y-1/2 text-[18px] text-muted leading-none"
            key={count}
            style={{ top: `${y(count)}%` }}
          >
            {count}
          </span>
        ))}
        {labels.map(({ championId, type, side, row, index, count }) => {
          const isLate = x(index) > 80
          const shift = side === 'up' ? -24 - row * 17 : 6 + row * 17
          return (
            <span
              className={`absolute whitespace-nowrap bg-ground/70 font-bold text-xs leading-4 ${side === 'up' ? 'text-ok' : 'text-ink'}`}
              key={`${type}${championId}`}
              style={{
                top: `calc(${y(count)}% + ${shift}px)`,
                ...(isLate ? { right: 0 } : { left: `${x(index)}%` }),
              }}
            >
              {side === 'up' ? '+' : '−'}
              {name(championId)}
            </span>
          )
        })}
      </div>
      <div className="ml-6 flex justify-between font-semibold text-muted text-xs">
        <span>{t.stats.start}</span>
        {games > 3 && <span>{t.stats.game(Math.round(games / 2))}</span>}
        <span>{t.stats.game(games)}</span>
      </div>
    </div>
  )
}

function Hours({ stats }: { stats: RunStats }) {
  const { t } = useLanguage()
  const { name } = useChampions()
  return (
    <>
      {stats.hours.map(({ games, wins }, slot) => (
        <div
          className="flex items-center gap-3 font-semibold text-nav"
          key={t.stats.slots[slot]}
        >
          <span className="w-24 shrink-0">{t.stats.slots[slot]}</span>
          <Bar className="bg-win" part={games ? wins / games : 0} />
          <span className="num w-12 text-right text-[24px] leading-[26px]">
            {wins}/{games}
          </span>
        </div>
      ))}
      {stats.lateDeath && (
        <p className="m-0 text-muted text-nav">
          {t.stats.sleep(name(stats.lateDeath))}
        </p>
      )}
    </>
  )
}

function Nemeses({ stats }: { stats: RunStats }) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const most = stats.nemeses[0]?.count ?? 1
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
      {stats.nemeses.map(({ championId, count }) => (
        <li className="flex items-center gap-3" key={championId}>
          <ChampionImage
            className="size-12 shrink-0"
            name={name(championId)}
            src={tile(championId)}
          />
          <span className="w-[84px] shrink-0 truncate font-bold">
            {name(championId)}
          </span>
          <Bar className="bg-loss" part={count / most} />
          <span className="shrink-0 text-right font-semibold text-muted text-sm">
            {t.stats.killedYou(count)}
          </span>
        </li>
      ))}
    </ul>
  )
}

function Past({ run, stats }: { run: Run; stats: RunStats }) {
  const { t, day } = useLanguage()
  const runs = [run, ...run.past]
  const most = Math.max(1, ...runs.map(({ wins }) => wins))
  return (
    <>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {runs.map(({ id, name, wins, endedAt }) => (
          <li className="flex items-center gap-3" key={id}>
            <span className="w-[124px] shrink-0 truncate font-bold text-nav">
              {name}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`block h-[22px] ${id === run.id ? 'bg-primary' : 'bg-raised'}`}
                style={{ width: `${(wins / most) * 100}%` }}
              />
            </span>
            <span className="num w-7 text-right text-[26px] leading-[29px]">
              {wins}
            </span>
            <span className="w-[110px] font-medium text-muted text-sm max-lg:hidden">
              {endedAt ? day(endedAt) : t.stats.ongoing}
            </span>
          </li>
        ))}
      </ul>
      {!run.endedAt && (
        <p className="m-0 text-muted text-nav">
          {stats.toBeat
            ? t.stats.toBeat(stats.toBeat.wins, stats.toBeat.name)
            : t.stats.isRecord}
        </p>
      )}
    </>
  )
}

function Misc({ stats }: { stats: RunStats }) {
  const { t, decimal } = useLanguage()
  const { name } = useChampions()
  const { minutes, carry, mostDeaths } = stats
  const where = (game: RunStats['carry']) =>
    game && t.run.atGame(name(game.championId), game.number ?? 0)
  return (
    <div className={TILES}>
      <Tile
        icon={Clock}
        label={t.stats.time}
        value={t.stats.duration(Math.floor(minutes / 60), minutes % 60)}
      />
      <Tile
        icon={Crosshair}
        label={t.stats.maxKills}
        text={where(carry)}
        value={carry?.kills}
      />
      <Tile icon={Gem} label={t.stats.cs} value={decimal(stats.csPerMinute)} />
      <Tile
        icon={Skull}
        label={t.stats.maxDeaths}
        text={where(mostDeaths)}
        value={mostDeaths?.deaths}
      />
    </div>
  )
}

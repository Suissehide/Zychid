import {
  ChampionImage,
  ChampionPortrait,
  type PortraitState,
} from '@zychid/ui/champion'
import { Note } from '@zychid/ui/data'
import { EmptyBox } from '@zychid/ui/feedback'
import {
  Clock,
  Crosshair,
  Dices,
  Flag,
  Flame,
  Gem,
  type LucideIcon,
  Skull,
  Swords,
  X,
} from 'lucide-react'
import { type ReactNode, useMemo } from 'react'

import type { Run } from '../api'
import { useChampions } from '../champions'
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
      <Section title={t.stats.byGame}>
        <ByGame stats={stats} />
      </Section>
      <Section title={t.stats.champions}>
        <Champions stats={stats} />
      </Section>
      <Section title={t.stats.awards}>
        <Awards stats={stats} />
      </Section>
      <div className="grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-2 lg:gap-y-15">
        <Section title={t.stats.alive}>
          <Alive stats={stats} />
        </Section>
        <Section title={t.stats.hours}>
          <Hours stats={stats} />
        </Section>
        {stats.nemeses.length > 0 && (
          <Section title={t.stats.nemesis}>
            <Nemeses stats={stats} />
          </Section>
        )}
        {run.past.length > 0 && (
          <Section title={t.stats.past}>
            <Past run={run} stats={stats} />
          </Section>
        )}
      </div>
      <Section title={t.stats.misc}>
        <Misc stats={stats} />
      </Section>
    </div>
  )
}

const Section = ({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) => (
  <section className="flex min-w-0 flex-col gap-3.5">
    <h2 className="display m-0 text-[32px] leading-8 lg:text-[42px] lg:leading-[42px]">
      {title}
    </h2>
    {children}
  </section>
)

const TILES = 'grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-4'

const Tile = ({
  icon: Icon,
  label,
  value,
  text,
  className = '',
}: {
  icon: LucideIcon
  label: string
  value: ReactNode
  text?: string
  className?: string
}) => (
  <div className="flex min-w-0 flex-col gap-1 bg-surface p-3.5 lg:p-5">
    <span className="flex items-center justify-between gap-2 font-bold text-muted text-sm">
      {label}
      <Icon aria-hidden className="shrink-0 text-ink" size={20} />
    </span>
    <span
      className={`num whitespace-nowrap text-[44px] leading-[48px] lg:text-[64px] lg:leading-[70px] ${className}`}
    >
      {value}
    </span>
    {text && <span className="font-medium text-muted text-sm">{text}</span>}
  </div>
)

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
  return (
    <>
      <div className="flex flex-wrap gap-x-6 gap-y-1 font-semibold text-sm">
        <span className="flex items-center gap-1.5">
          <span className="size-3.5 bg-ink" />
          {t.stats.kills}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3.5 border-2 border-ink" />
          {t.stats.assists}
        </span>
        <Note className="text-win" icon={Flag}>
          {t.game.win}
        </Note>
        <Note className="text-loss" icon={X}>
          {t.game.loss}
        </Note>
      </div>
      <ol className="m-0 flex list-none gap-1 overflow-x-auto p-0 [--chart:130px] lg:gap-4 lg:[--chart:185px]">
        {stats.games.map((game) => (
          <li
            aria-label={t.stats.gameBar(
              game.number ?? 0,
              name(game.championId),
              game.win ? t.game.win : t.game.loss,
              `${game.kills}/${game.deaths}/${game.assists}`,
            )}
            className={`flex min-w-5 max-w-24 flex-1 flex-col items-center justify-end ${game.win ? 'text-win' : 'text-loss'}`}
            key={game.matchId}
          >
            <span aria-hidden className="num text-[20px] text-ink leading-6">
              {game.kills + game.assists}
            </span>
            {game.assists > 0 && (
              <span
                className="mb-0.5 w-full shrink-0 border-2 border-current"
                style={height(game.assists)}
              />
            )}
            <span
              className="w-full shrink-0 bg-current"
              style={height(game.kills)}
            />
            <ChampionImage
              className="mt-2 aspect-square w-full max-w-10"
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
        ))}
      </ol>
    </>
  )
}

const Bar = ({ part, className }: { part: number; className: string }) => (
  <span className="block h-3 min-w-0 flex-1 bg-line">
    <span
      className={`block h-full ${className}`}
      style={{ width: `${part * 100}%` }}
    />
  </span>
)

const STATES: Record<string, PortraitState> = { died: 'dead', left: 'left' }

function Champions({ stats }: { stats: RunStats }) {
  const { t, decimal, percent } = useLanguage()
  const { name, tile } = useChampions()
  const portrait = (one: RunStats['champions'][number], size: number) => (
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
            {Object.entries(t.stats.columns).map(([key, label], index) => (
              <th
                className="py-2 pr-3 font-semibold first:pl-5"
                key={key}
                scope="col"
                style={{ width: `${[20, 10, 24, 17, 9, 10, 10][index]}%` }}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stats.champions.map((one) => (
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
              <td className="pr-3">
                <span className="flex items-center gap-3">
                  <Bar className="bg-win" part={one.winrate} />
                  <span className="w-[62px]">{percent(one.winrate)}</span>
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
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="m-0 list-none p-0 lg:hidden">
        {stats.champions.map((one) => (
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

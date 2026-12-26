import { ChampionImage } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Note } from '@zychid/ui/data'
import { EmptyBox } from '@zychid/ui/feedback'
import { Bar, StatSection, TILES, Tile } from '@zychid/ui/figures'
import { useMe } from '@zychid/ui/site/api'
import { useChampions } from '@zychid/ui/site/champions'
import { useRankName } from '@zychid/ui/site/riot-account'
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Flag,
  Flame,
  type LucideIcon,
  Moon,
  Pause,
  Skull,
  Swords,
  TrendingUp,
} from 'lucide-react'

import type {
  Challenge,
  Emblem,
  LolChallenge,
  Racer,
  TftChallenge,
} from '../api'
import {
  dailyLp,
  feederOf,
  hours,
  mineOf,
  nameOf,
  picks,
  playersOf,
  records,
  winrate,
} from '../challenge'
import { useLanguage } from '../i18n'
import { eighthOf, newSetAt, traitsOf } from '../tft'
import { useTftSet } from '../tft-set'
import { useFaces } from './faces'
import { scoreOf } from './games'
import { Alias, Portrait, signed } from './ranking'
import { EmblemTile } from './team'
import { TeamStats } from './team-stats'
import { TraitIcon } from './tft'
import { useDates } from './time'

const WEEK = 7 * 24 * 60 * 60 * 1000
const PICKS = 5
const TRAITS = 4
/** Au-delà, les montants ne tiennent plus au-dessus des barres. */
const LABELLED_DAYS = 31

const spanOf = (challenge: Challenge) => ({
  from: new Date(challenge.startsAt).getTime(),
  to: new Date(challenge.endsAt).getTime(),
  resetAt: challenge.game === 'tft' ? newSetAt(challenge.players) : undefined,
})

export function Stats({ challenge }: { challenge: Challenge }) {
  const { t } = useLanguage()
  return challenge.players.some(({ games }) => games.length > 0) ? (
    <Filled challenge={challenge} />
  ) : (
    <EmptyBox text={t.stats.emptyText} title={t.stats.empty} />
  )
}

function Filled({ challenge }: { challenge: Challenge }) {
  const { t } = useLanguage()
  const me = useMe()
  const players: Racer[] = challenge.players
  const found = useRecordsOf(challenge)
  const followed = mineOf(players, me?.id) ?? players[0]
  return (
    <div className="flex flex-col gap-10 lg:gap-15">
      <Totals challenge={challenge} />
      {challenge.teamSize !== null && (
        <TeamStats
          challenge={challenge}
          records={(items) => <Records items={items} />}
        />
      )}
      {found.length > 0 && (
        <StatSection title={t.stats.records}>
          <Records items={found} />
        </StatSection>
      )}
      {followed && followed.curve.length > 1 && (
        <StatSection
          title={
            followed.userId === me?.id
              ? t.stats.daily
              : t.stats.dailyOf(nameOf(followed))
          }
        >
          <Daily player={followed} {...spanOf(challenge)} />
        </StatSection>
      )}
      <div className="grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-2 lg:gap-y-15">
        <StatSection
          title={challenge.game === 'tft' ? t.tft.wins : t.stats.wins}
        >
          <Winrates meId={me?.id} players={players} />
        </StatSection>
        <StatSection title={t.stats.hours}>
          <Hours players={players} />
        </StatSection>
      </div>
      {challenge.game === 'tft' ? (
        <ChallengeTraits challenge={challenge} />
      ) : (
        <Picks challenge={challenge} />
      )}
    </div>
  )
}

function Picks({ challenge: { players } }: { challenge: LolChallenge }) {
  const { t, percent } = useLanguage()
  const games = players.flatMap((player) => player.games)
  return (
    <StatSection title={t.stats.picks}>
      <ul className="m-0 grid list-none grid-cols-1 gap-2.5 p-0 lg:grid-cols-5 lg:gap-4">
        {picks(games, PICKS).map((pick) => (
          <Pick
            {...pick}
            key={pick.championId}
            share={percent(pick.wins / pick.games)}
            text={t.stats.gamesOf(pick.games, playersOf(players).length)}
          />
        ))}
      </ul>
    </StatSection>
  )
}

/** Combien de fois chaque trait, et la place moyenne avec : aucun conseil de composition. */
function ChallengeTraits({
  challenge: { players },
}: {
  challenge: TftChallenge
}) {
  const { t, decimal } = useLanguage()
  const { trait } = useTftSet()
  const used = traitsOf(players.flatMap(({ games }) => games))
  return (
    <StatSection title={t.tft.traitsTitle}>
      <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {used.slice(0, TRAITS).map(({ id, games, average }) => (
          <li className="flex items-center gap-4 bg-surface p-4" key={id}>
            <TraitIcon className="size-[72px]" id={id} />
            <span className="flex min-w-0 flex-col">
              <span className="display line-clamp-2 text-[26px] leading-[28px]">
                {trait(id).name}
              </span>
              <span className="font-semibold text-muted text-sm">
                {t.stats.gamesOf(games, playersOf(players).length)}
              </span>
              <span className="font-bold text-sm">
                {t.tft.averageIs(decimal(average))}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </StatSection>
  )
}

const worstOf = <G extends { lp: number | null }, P extends { games: G[] }>(
  players: (P & { games: G[] })[],
) =>
  players
    .flatMap((player) => player.games.map((game) => ({ player, game })))
    .filter(({ game }) => (game.lp ?? 0) < 0)
    .sort((a, b) => (a.game.lp ?? 0) - (b.game.lp ?? 0))[0]

/** La partie qui a coûté le plus de LP, et comment elle a fini. */
function useWorst(challenge: Challenge) {
  const { t } = useLanguage()
  const { name } = useChampions()
  if (challenge.game === 'tft') {
    const worst = worstOf(challenge.players)
    return (
      worst && {
        lp: worst.game.lp ?? 0,
        text: t.tft.worstText(
          nameOf(worst.player),
          t.place(worst.game.placement),
        ),
      }
    )
  }
  const worst = worstOf(challenge.players)
  return (
    worst && {
      lp: worst.game.lp ?? 0,
      text: t.stats.worstText(
        nameOf(worst.player),
        name(worst.game.championId),
      ),
    }
  )
}

function Totals({ challenge }: { challenge: Challenge }) {
  const { t, percent } = useLanguage()
  const players: Racer[] = challenge.players
  const worst = useWorst(challenge)
  const wins = players.reduce((total, player) => total + player.wins, 0)
  const losses = players.reduce((total, player) => total + player.losses, 0)
  const best = [...players].sort((a, b) => (b.gain ?? 0) - (a.gain ?? 0))[0]
  return (
    <div className={TILES}>
      <Tile
        icon={Swords}
        label={t.stats.games(playersOf(players).length)}
        value={wins + losses}
      />
      <Tile
        className="text-win"
        icon={Flag}
        label={challenge.game === 'tft' ? t.tft.winrate : t.stats.winrate}
        value={percent(winrate({ wins, losses }))}
      />
      <Tile
        className="text-primary"
        icon={TrendingUp}
        label={t.stats.best}
        text={best?.gain ? t.stats.bestText(nameOf(best)) : undefined}
        value={best?.gain ? signed(best.gain) : '–'}
      />
      <Tile
        className="text-loss"
        icon={Skull}
        label={t.stats.worst}
        text={worst?.text}
        value={worst ? signed(worst.lp) : '–'}
      />
    </div>
  )
}

export interface RecordItem {
  icon: LucideIcon
  title: string
  who: string
  image?: string
  /** Pour une équipe, à la place de l'image. */
  emblem?: Emblem
  text: string
}

function useRecordsOf(challenge: Challenge) {
  const { t } = useLanguage()
  const { day } = useDates()
  const { name, tile } = useChampions()
  const isTft = challenge.game === 'tft'
  const faces = useFaces(isTft)
  const rankName = useRankName()
  const { from, to, resetAt } = spanOf(challenge)
  const { fire, comeback, noLife, stuck, night } = records(
    challenge.players,
    from,
    to,
    resetAt,
  )
  const feeder = challenge.game === 'lol' && feederOf(challenge.players)
  const eighth = challenge.game === 'tft' && eighthOf(challenge.players)
  const weeks = Math.ceil((Math.min(Date.now(), to) - from) / WEEK)
  const item = (
    icon: LucideIcon,
    title: string,
    player: Racer,
    text: string,
  ) => ({
    icon,
    title,
    who: nameOf(player),
    image: faces.tile(player)?.src,
    text,
  })
  return [
    fire &&
      item(
        Flame,
        t.stats.fire,
        fire.player,
        (isTft ? t.tft : t.stats).fireText(fire.count, fire.isOngoing),
      ),
    comeback &&
      item(
        TrendingUp,
        t.stats.comeback,
        comeback.player,
        t.stats.comebackText(comeback.lp, day(comeback.day)),
      ),
    noLife &&
      item(
        Clock,
        t.stats.noLife,
        noLife.player,
        t.stats.noLifeText(noLife.count, weeks),
      ),
    stuck?.player.rank &&
      item(
        Pause,
        t.stats.stuck,
        stuck.player,
        t.stats.stuckText(stuck.count, rankName(stuck.player.rank)),
      ),
    feeder && {
      ...item(
        Skull,
        t.stats.feeder,
        feeder.player,
        t.stats.feederText(scoreOf(feeder.game), name(feeder.game.championId)),
      ),
      image: tile(feeder.game.championId),
    },
    eighth &&
      item(
        Skull,
        t.tft.eighth,
        eighth.player,
        t.tft.eighthText(eighth.value, eighth.player.games.length),
      ),
    night &&
      item(Moon, t.stats.night, night.player, t.stats.nightText(night.count)),
  ].filter((one) => Boolean(one)) as RecordItem[]
}

export function Records({ items }: { items: RecordItem[] }) {
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-2 lg:grid-cols-3 lg:gap-4">
      {items.map(({ icon, title, who, image, emblem, text }) => (
        <li className="flex gap-3.5 bg-surface" key={title}>
          {emblem ? (
            <EmblemTile
              className="h-auto! w-[88px]! self-stretch lg:w-[130px]!"
              emblem={emblem}
            />
          ) : (
            <ChampionImage
              className="w-[88px] shrink-0 self-stretch lg:h-[130px] lg:w-[130px]"
              name={who}
              src={image}
            />
          )}
          <div className="flex min-h-[104px] min-w-0 flex-col justify-center gap-0.5 py-2.5 pr-3.5">
            <Note className="font-bold text-primary" icon={icon} size={18}>
              {title}
            </Note>
            <span className="display truncate text-[30px] leading-[32px] lg:text-[38px] lg:leading-[40px]">
              {who}
            </span>
            <span className="font-medium text-sm lg:text-nav">{text}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

function Daily({
  player,
  from,
  to,
  resetAt,
}: {
  player: Racer
  from: number
  to: number
  resetAt?: number
}) {
  const { t } = useLanguage()
  const { axis, day } = useDates()
  const days = dailyLp(player, from, to, resetAt)
  const all = days.map(({ lp }) => lp)
  const high = Math.max(0, ...all)
  const low = Math.min(0, ...all)
  const size = Math.max(1, high - low)
  const isEnd = (lp: number) => lp !== 0 && (lp === high || lp === low)
  return (
    <>
      <div className="flex flex-wrap gap-x-6 gap-y-1">
        <Note className="font-bold text-win" icon={ArrowUp}>
          {t.stats.taken}
        </Note>
        <Note className="font-bold text-loss" icon={ArrowDown}>
          {t.stats.lost}
        </Note>
        <span className="font-bold text-sm">
          {t.stats.total(signed(player.gain ?? 0))}
        </span>
      </div>
      <ol className="relative m-0 my-6 flex h-[130px] list-none gap-px p-0 lg:h-[200px] lg:gap-[3px]">
        <li
          aria-hidden
          className="absolute inset-x-0 border-muted border-t-2"
          style={{ top: `${(high / size) * 100}%` }}
        />
        {days.map(({ day: at, lp }) => (
          <li
            aria-label={`${day(at)}, ${signed(lp)} LP`}
            className="relative min-w-0 flex-1"
            key={at}
          >
            {lp !== 0 && (
              <span
                aria-hidden
                className={cn(
                  'absolute inset-x-0 flex justify-center',
                  lp > 0 ? 'bg-win' : 'bg-loss',
                )}
                style={{
                  top: `${((high - Math.max(lp, 0)) / size) * 100}%`,
                  height: `${(Math.abs(lp) / size) * 100}%`,
                }}
              >
                <span
                  className={cn(
                    'num absolute text-[16px] leading-5',
                    lp > 0 ? 'bottom-full' : 'top-full',
                    isEnd(lp)
                      ? 'text-ink'
                      : cn(
                          'text-muted max-lg:hidden',
                          days.length > LABELLED_DAYS && 'hidden',
                        ),
                  )}
                >
                  {signed(lp)}
                </span>
              </span>
            )}
          </li>
        ))}
      </ol>
      <div className="flex justify-between font-semibold text-muted text-xs">
        {axis(from, to).map(({ at, label }, index, ticks) => (
          <span
            className={cn(
              index % 2 === 1 && index < ticks.length - 1 && 'max-lg:hidden',
            )}
            key={at}
          >
            {label}
          </span>
        ))}
      </div>
    </>
  )
}

function Winrates({ players, meId }: { players: Racer[]; meId?: string }) {
  const { t, percent } = useLanguage()
  const ranked = players
    .filter(({ games }) => games.length > 0)
    .sort((a, b) => winrate(b) - winrate(a))
  return (
    <>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {ranked.map((player) => (
          <li className="flex items-center gap-3" key={player.id}>
            <Portrait row={player} size={40} />
            <span className="flex w-[72px] shrink-0 flex-col lg:w-24">
              <span className="truncate font-bold text-nav">
                {player.displayName}
              </span>
              <Alias className="text-muted" row={player} />
            </span>
            <span className="relative flex flex-1">
              <Bar
                className={player.userId === meId ? 'bg-primary' : 'bg-win'}
                part={winrate(player)}
              />
              <span
                aria-hidden
                className="absolute -inset-y-1 left-1/2 w-0.5 bg-ink"
              />
            </span>
            <span className="num w-14 text-right text-[26px] leading-7">
              {percent(winrate(player))}
            </span>
          </li>
        ))}
      </ul>
      <span className="font-semibold text-muted text-sm">{t.stats.half}</span>
    </>
  )
}

/** Du lundi au dimanche : le 4 janvier 2027 est un lundi. */
const MONDAY = new Date(2027, 0, 4)

function Hours({ players }: { players: Racer[] }) {
  const { t, locale } = useLanguage()
  const grid = hours(players)
  const most = Math.max(1, ...grid.flat())
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' })
  const names = Array.from({ length: 7 }, (_, index) =>
    weekday.format(
      new Date(
        MONDAY.getFullYear(),
        MONDAY.getMonth(),
        MONDAY.getDate() + index,
      ),
    ),
  )
  return (
    <table className="w-full table-fixed border-separate border-spacing-[3px]">
      <thead>
        <tr>
          <td className="w-[60px] lg:w-[74px]" />
          {names.map((name) => (
            <th
              className="pb-1 font-semibold text-muted text-sm first-letter:uppercase"
              key={name}
              scope="col"
            >
              <span className="sr-only">{name}</span>
              <span aria-hidden className="inline-block first-letter:uppercase">
                {name.slice(0, 3)}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {grid.map((row, slot) => (
          <tr key={t.stats.slots[slot]}>
            <th
              className="text-left font-semibold text-muted text-sm"
              scope="row"
            >
              {t.stats.slots[slot]}
            </th>
            {row.map((count, day) => {
              const part = count / most
              return (
                <td
                  className={cn(
                    'num h-11 text-center text-[20px] lg:h-14 lg:text-[24px]',
                    part > 0.45 && 'text-ground',
                  )}
                  key={names[day]}
                  style={{
                    background: `color-mix(in srgb, var(--color-primary) ${Math.round(part * 100)}%, var(--color-surface))`,
                  }}
                >
                  {count}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Pick({
  championId,
  games,
  wins,
  share,
  text,
}: {
  championId: number
  games: number
  wins: number
  share: string
  text: string
}) {
  const { name, tile } = useChampions()
  return (
    <li className="flex items-center gap-3 lg:flex-col lg:items-stretch lg:gap-0 lg:bg-surface">
      <ChampionImage
        className="size-12 shrink-0 lg:aspect-[5/3] lg:h-auto lg:w-full"
        name={name(championId)}
        src={tile(championId)}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 lg:p-3.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="display truncate text-[24px] leading-7 lg:text-[32px] lg:leading-9">
            {name(championId)}
          </span>
          <span className="num text-[26px] leading-7 lg:text-[30px]">
            {share}
          </span>
        </span>
        <span className="flex">
          <Bar className="bg-win" part={wins / games} />
        </span>
        <span className="font-semibold text-muted text-sm">{text}</span>
      </div>
    </li>
  )
}

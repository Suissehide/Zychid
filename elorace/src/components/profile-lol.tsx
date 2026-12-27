import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Avatar } from '@zychid/ui/data'
import { EmptyState } from '@zychid/ui/feedback'
import { SelectField } from '@zychid/ui/field'
import { Bar } from '@zychid/ui/figures'
import { useChampions } from '@zychid/ui/site/champions'
import { ArrowRight, Check, Swords, X } from 'lucide-react'
import { useState } from 'react'

import type { LolProfile, LolQueue, ProfileGame, Role } from '../api'
import { useLanguage } from '../i18n'
import {
  championsOf,
  foesOf,
  groupBy,
  inQueue,
  ROLES,
  type Summary,
  summaryOf,
  usualOf,
} from '../profile'
import { Matches } from './profile-match'
import {
  Block,
  Bones,
  Habit,
  Habits,
  LeagueCard,
  ProfileCurve,
  useNumbers,
} from './profile-parts'

const LATEST = 20
const TOP = 5
const TOP_LATEST = 3
const FOES = 3
const FIRST_GAMES = 5
const ALL_GAMES = 10

const placementsIn = (games: ProfileGame[], queue: LolQueue) =>
  inQueue(games, queue).filter(({ remake }) => !remake).length

export function LolSummary({
  profile,
  accountId,
  name,
}: {
  profile: LolProfile
  accountId: string
  name: string
}) {
  const { t } = useLanguage()
  const { games, leagues, best, curve, mates, reading } = profile
  const usual = usualOf(games)
  return (
    // Sur téléphone, les habitudes passent après les parties.
    <div className="grid grid-cols-1 gap-x-12 gap-y-9 xl:grid-cols-[400px_minmax(0,1fr)] xl:grid-rows-[auto_1fr]">
      <div className="flex flex-col gap-3 md:max-xl:grid md:max-xl:grid-cols-2">
        {leagues && (
          <LeagueCard
            best={best}
            label={t.profile.queues.solo}
            league={leagues.main}
            placements={placementsIn(games, 'solo')}
          />
        )}
        {leagues?.flex && (
          <LeagueCard
            label={t.profile.queues.flex}
            league={leagues.flex}
            placements={placementsIn(games, 'flex')}
          />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-9 xl:col-start-2 xl:row-span-2 xl:row-start-1">
        {games.length > 0 && <Latest games={games} />}
        {(games.length > 0 || curve.length > 0) && (
          <Block title={t.profile.curve}>
            <ProfileCurve curve={curve} name={name} />
          </Block>
        )}
        {games.length === 0 && reading ? (
          <Bones />
        ) : (
          <Matches accountId={accountId} first={FIRST_GAMES} games={games} />
        )}
      </div>
      {usual.length > 0 && (
        <div className="flex min-w-0 flex-col gap-9">
          <TopChampions games={usual} />
          <Roles games={usual} />
          <Mates mates={mates} />
        </div>
      )}
    </div>
  )
}

/** Sa forme : les vingt dernières parties, remakes exclus. */
function Latest({ games }: { games: ProfileGame[] }) {
  const { t, percent } = useLanguage()
  const numbers = useNumbers()
  const { name, tile } = useChampions()
  const last = games.filter(({ remake }) => !remake).slice(0, LATEST)
  const all = summaryOf(last)
  return (
    <Block title={t.profile.latest(last.length)}>
      <div className="flex flex-col gap-4 bg-surface p-5">
        <div className="flex items-start justify-between gap-6">
          <span className="flex flex-1 flex-col">
            <span
              className={cn(
                'num text-[44px] leading-[48px]',
                all.winrate >= 0.5 ? 'text-win' : 'text-loss',
              )}
            >
              {percent(all.winrate)}
            </span>
            <span className="font-semibold text-sm">
              {t.profile.record(all.wins, all.games - all.wins)}
            </span>
          </span>
          <span className="flex flex-1 flex-col">
            <span className="num text-[44px] leading-[48px]">
              {numbers.ratio(all.ratio)}
            </span>
            <span className="font-semibold text-sm">
              {t.profile.kdaOf(useAverages(all))}
            </span>
          </span>
          <ul className="m-0 hidden w-[430px] list-none flex-col gap-1.5 p-0 lg:flex">
            {championsOf(last)
              .slice(0, TOP_LATEST)
              .map(({ key, games: played, wins, winrate }) => (
                <li className="flex items-center gap-3" key={key}>
                  <ChampionImage
                    className="size-8 shrink-0"
                    name={name(key)}
                    src={tile(key)}
                  />
                  <span className="w-20 truncate font-bold text-sm">
                    {name(key)}
                  </span>
                  <span className="w-16 whitespace-nowrap text-muted text-xs">
                    {t.profile.ofPlayed(wins, played)}
                  </span>
                  <Bar className="bg-win" part={winrate} />
                  <span className="num w-14 text-right text-[22px] leading-6">
                    {percent(winrate)}
                  </span>
                </li>
              ))}
          </ul>
        </div>
        <ol className="m-0 grid list-none grid-cols-10 gap-1 p-0 sm:grid-cols-20">
          {last.map(({ matchId, win }) => {
            const Icon = win ? Check : X
            return (
              <li
                className={cn(
                  'grid h-7 place-items-center',
                  win ? 'bg-win text-ground' : 'border-2 border-loss text-loss',
                )}
                key={matchId}
              >
                <Icon aria-hidden size={16} />
                <span className="sr-only">{win ? t.win : t.loss}</span>
              </li>
            )
          })}
        </ol>
        <span className="text-muted text-sm">{t.profile.newestFirst}</span>
      </div>
    </Block>
  )
}

/** « 6,4 / 4,8 / 6,1 » */
function useAverages({ kills, deaths, assists }: Summary) {
  const { decimal } = useLanguage()
  return [kills, deaths, assists].map(decimal).join(' / ')
}

function TopChampions({ games }: { games: ProfileGame[] }) {
  const { t } = useLanguage()
  const { ratio } = useNumbers()
  const { name, tile } = useChampions()
  return (
    <Block title={t.profile.champions}>
      <Habits>
        {championsOf(games)
          .slice(0, TOP)
          .map((one) => (
            <Habit
              extra={
                <span className="flex w-12 shrink-0 flex-col">
                  <span className="num text-[22px] leading-6">
                    {ratio(one.ratio)}
                  </span>
                  <span className="text-muted text-xs">KDA</span>
                </span>
              }
              games={t.games(one.games)}
              image={
                <ChampionImage
                  className="size-12 shrink-0"
                  name={name(one.key)}
                  src={tile(one.key)}
                />
              }
              key={one.key}
              name={name(one.key)}
              part={one.winrate}
            />
          ))}
      </Habits>
      <Button asChild size="sm" variant="secondary">
        <Link
          from="/joueurs/$playerId"
          resetScroll={false}
          search={(old) => ({ ...old, onglet: 'champions' })}
          to="."
        >
          {t.profile.allChampions}
          <ArrowRight aria-hidden />
        </Link>
      </Button>
    </Block>
  )
}

function Roles({ games }: { games: ProfileGame[] }) {
  const { t } = useLanguage()
  const played = groupBy(games, ({ role }) => role)
  return (
    played.length > 0 && (
      <Block title={t.profile.roles}>
        <Habits>
          {played.map(({ key, games: count, winrate }) => (
            <Habit
              games={t.games(count)}
              key={key}
              name={t.profile.role[key]}
              part={winrate}
            />
          ))}
        </Habits>
      </Block>
    )
  )
}

function Mates({ mates }: Pick<LolProfile, 'mates'>) {
  const { t } = useLanguage()
  return (
    mates.length > 0 && (
      <Block title={t.profile.mates}>
        <Habits>
          {mates.map(({ key, name, games, wins }) => (
            <Habit
              games={t.games(games)}
              image={<Avatar name={name} size={40} />}
              key={key}
              name={name}
              part={wins / games}
            />
          ))}
        </Habits>
      </Block>
    )
  )
}

export const LolGames = ({
  profile,
  accountId,
}: {
  profile: LolProfile
  accountId: string
}) =>
  profile.games.length === 0 && profile.reading ? (
    <Bones />
  ) : (
    <Matches accountId={accountId} first={ALL_GAMES} games={profile.games} />
  )

const SORTS = ['games', 'winrate', 'ratio'] as const
const FILES = ['all', 'solo', 'flex', 'normal'] as const

export function LolChampions({ profile }: { profile: LolProfile }) {
  const { t } = useLanguage()
  const counted = profile.games.filter(({ remake }) => !remake)
  const hasSolo = inQueue(counted, 'solo').length > 0
  const [file, setFile] = useState<(typeof FILES)[number]>(
    hasSolo ? 'solo' : 'all',
  )
  const [role, setRole] = useState<Role | ''>('')
  const [sort, setSort] = useState<(typeof SORTS)[number]>('games')
  const games = inQueue(counted, file === 'all' ? undefined : file).filter(
    (game) => !role || game.role === role,
  )
  const rows = championsOf(games).sort((a, b) => b[sort] - a[sort])
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[repeat(3,240px)]">
        <SelectField
          label={t.profile.queue}
          onChange={({ target }) =>
            setFile(target.value as (typeof FILES)[number])
          }
          value={file}
        >
          {FILES.map((one) => (
            <option key={one} value={one}>
              {t.profile.filters[one]}
            </option>
          ))}
        </SelectField>
        <div className="max-lg:hidden">
          <SelectField
            label={t.profile.roleOf}
            onChange={({ target }) => setRole(target.value as Role | '')}
            value={role}
          >
            <option value="">{t.profile.allRoles}</option>
            {ROLES.map((one) => (
              <option key={one} value={one}>
                {t.profile.role[one]}
              </option>
            ))}
          </SelectField>
        </div>
        <SelectField
          label={t.profile.sortBy}
          onChange={({ target }) =>
            setSort(target.value as (typeof SORTS)[number])
          }
          value={sort}
        >
          {SORTS.map((one) => (
            <option key={one} value={one}>
              {t.profile.sorts[one]}
            </option>
          ))}
        </SelectField>
      </div>
      {rows.length === 0 ? (
        <EmptyState
          icon={<Swords size={40} />}
          text={t.profile.noneText}
          title={t.profile.none}
        />
      ) : (
        <>
          <ChampionTable rows={rows} />
          <Foes games={games} />
        </>
      )}
    </>
  )
}

type ChampionLine = Summary & { key: number }

/** Un tableau sur grand écran, une carte par champion sur téléphone. */
function ChampionTable({ rows }: { rows: ChampionLine[] }) {
  const { t } = useLanguage()
  return (
    <table className="block w-full border-collapse text-left lg:table">
      <thead className="sr-only lg:not-sr-only lg:table-header-group">
        <tr className="text-muted text-sm *:pb-2.5 *:font-semibold">
          <th scope="col">{t.profile.champion}</th>
          <th scope="col">{t.versus.rows.games}</th>
          <th scope="col">{t.player.winrate}</th>
          <th scope="col">{t.versus.rows.kda}</th>
          <th scope="col">{t.profile.csPerMinute}</th>
          <th scope="col">{t.profile.damagePerMinute}</th>
          <th scope="col">{t.profile.vision}</th>
        </tr>
      </thead>
      <tbody className="flex flex-col gap-2.5 lg:table-row-group">
        {rows.map((row) => (
          <ChampionRow key={row.key} row={row} />
        ))}
      </tbody>
    </table>
  )
}

const figure = 'num block text-[24px] leading-7 lg:text-[28px] lg:leading-8'
/** Le nom de la colonne, répété sous chaque chiffre sur téléphone. */
const Under = ({ children }: { children: string }) => (
  <span aria-hidden className="font-semibold text-sm lg:hidden">
    {children}
  </span>
)

function ChampionRow({ row }: { row: ChampionLine }) {
  const { t, percent, decimal } = useLanguage()
  const { ratio } = useNumbers()
  const { name, tile } = useChampions()
  const averages = useAverages(row)
  const losses = row.games - row.wins
  return (
    <tr className="grid grid-cols-[1fr_1fr_1.3fr_auto] items-center gap-x-2 gap-y-3 bg-surface p-3.5 lg:table-row lg:h-[78px] lg:border-line lg:border-t-2 lg:bg-transparent">
      <th className="col-span-4 pr-16 lg:pr-4" scope="row">
        <span className="flex items-center gap-3.5">
          <ChampionImage
            className="size-14 shrink-0"
            name={name(row.key)}
            src={tile(row.key)}
          />
          <span className="flex min-w-0 flex-col">
            <span className="display text-[30px] leading-8 lg:text-[36px] lg:leading-9">
              {name(row.key)}
            </span>
            <span className="font-medium text-muted text-xs lg:hidden">
              {t.profile.recordShort(row.games, row.wins, losses)}
            </span>
          </span>
        </span>
      </th>
      <td className="hidden lg:table-cell">
        <span className={figure}>{row.games}</span>
      </td>
      <td className="relative col-span-4 lg:static lg:w-[28%] lg:pr-8">
        <span className="flex items-center gap-3.5">
          <Bar className="bg-win" part={row.winrate} />
          <span className="num text-[28px] leading-8 max-lg:absolute max-lg:right-0 max-lg:bottom-[34px] lg:w-14 lg:text-right lg:text-[24px]">
            {percent(row.winrate)}
          </span>
        </span>
        <span className="hidden text-muted text-xs lg:block">
          {t.profile.record(row.wins, losses)}
        </span>
      </td>
      <td>
        <span className={figure}>{ratio(row.ratio)}</span>
        <span className="hidden text-muted text-xs lg:block">{averages}</span>
        <Under>KDA</Under>
      </td>
      <td>
        <span className={figure}>{decimal(row.cs)}</span>
        <Under>{t.profile.csPerMinute}</Under>
      </td>
      <td>
        <span className={figure}>{Math.round(row.damage)}</span>
        <Under>{t.profile.damagePerMinute}</Under>
      </td>
      <td>
        <span className={figure}>{Math.round(row.vision)}</span>
        <Under>{t.profile.vision}</Under>
      </td>
    </tr>
  )
}

function Foes({ games }: { games: ProfileGame[] }) {
  const { t } = useLanguage()
  const { beaten, feared } = foesOf(games)
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-x-16 gap-y-9 lg:grid-cols-2">
        <FoeList
          empty={t.profile.beatenNone}
          rows={beaten}
          title={t.profile.beaten}
        />
        <FoeList
          empty={t.profile.fearedNone}
          rows={feared}
          title={t.profile.feared}
        />
      </div>
      <span className="text-muted text-sm">{t.profile.foesNote}</span>
    </div>
  )
}

function FoeList({
  title,
  rows,
  empty,
}: {
  title: string
  rows: ChampionLine[]
  empty: string
}) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  return (
    <Block title={title}>
      {rows.length === 0 && <p className="m-0 text-muted">{empty}</p>}
      <Habits>
        {rows.slice(0, FOES).map((one) => (
          <Habit
            games={t.games(one.games)}
            image={
              <ChampionImage
                className="size-12 shrink-0"
                name={name(one.key)}
                src={tile(one.key)}
              />
            }
            key={one.key}
            name={name(one.key)}
            part={one.winrate}
          />
        ))}
      </Habits>
    </Block>
  )
}

import { ChampionImage } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { EmptyBox } from '@zychid/ui/feedback'
import { SelectField } from '@zychid/ui/field'
import { Bar } from '@zychid/ui/figures'
import { SectionTitle } from '@zychid/ui/layout'
import { useMe } from '@zychid/ui/site/api'
import { useChampions } from '@zychid/ui/site/champions'
import { Crown } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import type {
  Challenge,
  LolChallenge,
  LolGame,
  Played,
  Racer,
  RankBy,
  TftChallenge,
  TftGame,
} from '../api'
import {
  compare,
  duelOf,
  meetings,
  mineOf,
  nameOf,
  picks,
  type StatKey,
} from '../challenge'
import { useLanguage } from '../i18n'
import { compareTft, type TftStatKey, tables, traitsOf } from '../tft'
import { Duel, usePlayerText } from './duel'
import { useFaces } from './faces'
import { GameRow, scoreOf } from './games'
import { Toggle } from './team'
import { TeamFaces } from './team-versus'
import { PlaceTile, UsedList } from './tft'
import { useDates } from './time'

const MAINS = 3

interface Compared<K extends string> {
  key: K
  values: readonly [number, number]
  better: 0 | 1 | null
}

export type Wrap = (children: ReactNode) => ReactNode

/** Le contenu tient dans la page ; le duel, lui, va d'un bord à l'autre. */
export function FaceToFace({
  challenge,
  wrap,
}: {
  challenge: Challenge
  wrap: Wrap
}) {
  const { t } = useLanguage()
  const isTeamed = challenge.teamSize !== null
  const [who, setWho] = useState<'teams' | 'players'>('teams')
  const toggle = isTeamed && (
    <Toggle
      label={t.teams.who}
      onChange={setWho}
      options={[
        ['players', t.teams.twoPlayers],
        ['teams', t.teams.twoTeams],
      ]}
      value={who}
    />
  )
  if (isTeamed && who === 'teams') {
    return <TeamFaces challenge={challenge} toggle={toggle} wrap={wrap} />
  }
  return challenge.game === 'tft' ? (
    <TftFaces challenge={challenge} toggle={toggle} wrap={wrap} />
  ) : (
    <LolFaces challenge={challenge} toggle={toggle} wrap={wrap} />
  )
}

/** Qui affronter : le choix du mode, s'il y en a un, et les deux listes. */
export const Pickers = ({
  toggle,
  children,
}: {
  toggle: ReactNode
  children: ReactNode
}) => (
  <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
    {toggle}
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-[260px_260px] lg:gap-4">
      {children}
    </div>
  </div>
)

function LolFaces({
  challenge,
  toggle,
  wrap,
}: {
  challenge: LolChallenge
  toggle: ReactNode
  wrap: Wrap
}) {
  const { t, decimal, percent } = useLanguage()
  const show = (stat: StatKey, value: number) => {
    if (stat === 'winrate') {
      return percent(value)
    }
    if (stat === 'lp') {
      return signedDecimal(decimal(value), value)
    }
    if (stat === 'tilt') {
      return t.versus.losses(value)
    }
    return stat === 'games' || stat === 'streak'
      ? String(value)
      : decimal(value)
  }
  return (
    <Faces
      compare={compare}
      details={(a, b, isMine) => (
        <>
          <Mains player={a} tone="bg-ink" />
          <Mains player={b} tone="bg-primary" />
          <Meetings a={a} b={b} isMine={isMine} />
        </>
      )}
      labels={t.versus.rows}
      players={challenge.players}
      rankBy={challenge.rankBy}
      show={show}
      toggle={toggle}
      wrap={wrap}
    />
  )
}

function TftFaces({
  challenge,
  toggle,
  wrap,
}: {
  challenge: TftChallenge
  toggle: ReactNode
  wrap: Wrap
}) {
  const { t, decimal, percent } = useLanguage()
  const show = (stat: TftStatKey, value: number) => {
    if (stat === 'top4') {
      return percent(value)
    }
    if (stat === 'lp') {
      return signedDecimal(decimal(value), value)
    }
    return stat === 'average' ? decimal(value) : String(value)
  }
  return (
    <Faces
      compare={compareTft}
      details={(a, b, isMine) => (
        <>
          <Comps player={a} />
          <Comps player={b} />
          <Tables a={a} b={b} isMine={isMine} />
        </>
      )}
      labels={t.tft.rows}
      players={challenge.players}
      rankBy={challenge.rankBy}
      show={show}
      toggle={toggle}
      wrap={wrap}
    />
  )
}

export const signedDecimal = (text: string, value: number) =>
  `${value > 0 ? '+' : ''}${text.replace('-', '−')}`

function Faces<G extends Played, K extends string>({
  players,
  rankBy,
  compare: compareTwo,
  labels,
  show,
  details,
  toggle,
  wrap,
}: {
  players: Racer<G>[]
  rankBy: RankBy
  compare: (
    a: Racer<G>,
    b: Racer<G>,
  ) => { rows: Compared<K>[]; score: readonly [number, number] }
  labels: Record<K, string>
  show: (stat: K, value: number) => string
  /** Sous les stats : ce que chacun joue, et leurs parties communes. */
  details: (a: Racer<G>, b: Racer<G>, isMine: boolean) => ReactNode
  toggle: ReactNode
  wrap: Wrap
}) {
  const { t } = useLanguage()
  const me = useMe()
  const textOf = usePlayerText()
  const { art } = useFaces(players.some(({ unit }) => unit))
  const duel = duelOf(players, rankBy, me?.id)
  const mine = mineOf(players, me?.id)
  const second = duel?.right ?? mine ?? players[1]
  const first = duel?.left ?? players.find((one) => one !== second)
  const [ids, setIds] = useState([first?.id, second?.id])
  const [a, b] = ids.map((id) => players.find((one) => one.id === id))
  if (!(a && b)) {
    return wrap(
      <>
        {toggle}
        <EmptyBox text={t.versus.emptyText} title={t.versus.empty} />
      </>,
    )
  }
  const idle = [a, b].find(({ games }) => games.length === 0)
  const { rows, score } = idle
    ? { rows: [], score: [0, 0] as const }
    : compareTwo(a, b)
  const select = (side: 0 | 1, label: string) => (
    <SelectField
      label={label}
      onChange={(event) =>
        setIds(side ? [a.id, event.target.value] : [event.target.value, b.id])
      }
      value={side ? b.id : a.id}
    >
      {players
        .filter(({ id }) => id !== (side ? a.id : b.id))
        .map((one) => (
          <option key={one.id} value={one.id}>
            {nameOf(one)}
          </option>
        ))}
    </SelectField>
  )
  const side = (one: Racer<G>) => ({
    name: one.displayName,
    ...art(one),
    text: textOf(one, me?.id),
  })
  return (
    <>
      {wrap(
        <Pickers toggle={toggle}>
          {select(0, t.versus.first)}
          {select(1, t.versus.second)}
        </Pickers>,
      )}
      <Duel
        left={side(a)}
        right={side(b)}
        score={idle ? 'VS' : t.versus.score(...score)}
        text={idle ? undefined : t.versus.onStats}
      />
      {wrap(
        idle ? (
          <EmptyBox
            text={t.versus.noGamesText}
            title={t.versus.noGames(nameOf(idle))}
          />
        ) : (
          <>
            <ul className="m-0 w-full max-w-[1000px] list-none self-center p-0">
              {rows.map((row) => (
                <StatRow
                  better={row.better}
                  key={row.key}
                  label={labels[row.key]}
                  show={(value) => show(row.key, value)}
                  values={row.values}
                />
              ))}
            </ul>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-14">
              {details(a, b, [a.userId, b.userId].includes(me?.id ?? ''))}
            </div>
          </>
        ),
      )}
    </>
  )
}

export function StatRow({
  label,
  values,
  better,
  show,
}: {
  label: string
  values: readonly [number, number]
  better: 0 | 1 | null
  show: (value: number, side: 0 | 1) => string
}) {
  const most = Math.max(...values.map(Math.abs)) || 1
  const half = (side: 0 | 1) => (
    <Half
      isBehind={better !== null && better !== side}
      isBetter={better === side}
      part={Math.abs(values[side]) / most}
      side={side}
      text={show(values[side], side)}
    />
  )
  return (
    <li className="relative flex gap-1 border-line border-t-2 pt-2.5 pb-3 lg:pt-4">
      <span className="absolute inset-x-0 top-3.5 text-center font-bold text-xs lg:top-6 lg:text-base">
        {label}
      </span>
      {half(0)}
      {half(1)}
    </li>
  )
}

/** Une moitié de ligne : sa barre part du centre. */
function Half({
  side,
  text,
  part,
  isBetter,
  isBehind,
}: {
  side: 0 | 1
  text: ReactNode
  part: number
  isBetter: boolean
  isBehind: boolean
}) {
  const { t } = useLanguage()
  const [align, row, bar, color, fill, faded] = side
    ? ([
        'items-end',
        'flex-row-reverse',
        'justify-start',
        'text-primary',
        'bg-primary',
        'bg-primary opacity-45',
      ] as const)
    : ([
        'items-start',
        '',
        'justify-end',
        'text-ink',
        'bg-ink',
        'bg-line',
      ] as const)
  return (
    <span className={cn('flex min-w-0 flex-1 flex-col gap-1', align)}>
      <span
        className={cn(
          'flex items-center gap-2',
          row,
          isBehind ? 'text-muted' : color,
        )}
      >
        {isBetter && (
          <>
            <Crown aria-hidden className="text-ink" size={20} />
            <span className="sr-only">{t.versus.better}</span>
          </>
        )}
        <span className="num text-[26px] leading-8 lg:text-[42px] lg:leading-[46px]">
          {text}
        </span>
      </span>
      <span className={cn('flex w-full', bar)}>
        <span
          className={cn('h-2.5 lg:h-3.5', isBehind ? faded : fill)}
          style={{ width: `${part * 100}%` }}
        />
      </span>
    </span>
  )
}

function Mains({ player, tone }: { player: Racer<LolGame>; tone: string }) {
  const { t, percent } = useLanguage()
  const { name, tile } = useChampions()
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="m-0 font-bold text-nav">
        {t.versus.mains(nameOf(player))}
      </h2>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {picks(player.games, MAINS).map(({ championId, games, wins }) => (
          <li className="flex items-center gap-3" key={championId}>
            <ChampionImage
              className="size-11 shrink-0"
              name={name(championId)}
              src={tile(championId)}
            />
            <span className="w-20 shrink-0 truncate font-bold text-nav">
              {name(championId)}
            </span>
            <Bar className={tone} part={wins / games} />
            <span className="num w-14 text-right text-[24px] leading-[26px]">
              {percent(wins / games)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Comps({ player }: { player: Racer<TftGame> }) {
  const { t } = useLanguage()
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="m-0 font-bold text-nav">{t.tft.comps(nameOf(player))}</h2>
      <UsedList
        items={traitsOf(player.games).slice(0, MAINS)}
        kind="trait"
        note={t.tft.average}
      />
    </section>
  )
}

/** Leurs parties à la même table, avec la place de chacun. */
function Tables({
  a,
  b,
  isMine,
}: {
  a: Racer<TftGame>
  b: Racer<TftGame>
  isMine: boolean
}) {
  const { t } = useLanguage()
  const { short } = useDates()
  const met = tables(a, b)
  const won = met.filter(([one, two]) => one.placement < two.placement).length
  const lead = won * 2 >= met.length ? a : b
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>
        {isMine ? t.versus.together : t.versus.togetherOf}
      </SectionTitle>
      {met.length === 0 ? (
        <EmptyBox text={t.tft.neverText} title={t.versus.never} />
      ) : (
        <>
          <div className="flex items-center gap-4">
            <span className="display text-[60px] leading-[52px]">
              {met.length}
            </span>
            <span className="flex flex-col text-nav">
              <span className="font-bold">{t.tft.together(met.length)}</span>
              <span className="font-semibold text-muted">
                {t.tft.ahead(
                  nameOf(lead),
                  Math.max(won, met.length - won),
                  met.length,
                )}
              </span>
            </span>
          </div>
          <ul className="m-0 list-none p-0">
            {met.map(([one, two]) => (
              <li
                className="flex items-center gap-2.5 border-line border-t-2 py-3"
                key={one.matchId}
              >
                <PlaceTile place={one.placement} />
                <span className="min-w-0 flex-1 truncate font-bold text-sm">
                  {a.displayName}
                </span>
                <span className="shrink-0 font-semibold text-muted text-xs">
                  {short(one.endedAt)}
                </span>
                <span className="min-w-0 flex-1 truncate text-right font-bold text-primary text-sm">
                  {b.displayName}
                </span>
                <PlaceTile place={two.placement} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

function Meetings({
  a,
  b,
  isMine,
}: {
  a: Racer<LolGame>
  b: Racer<LolGame>
  isMine: boolean
}) {
  const { t } = useLanguage()
  const { name } = useChampions()
  const met = meetings(a, b)
  const won = met.filter(([game]) => game.win).length
  const lost = met.length - won
  const lead = won > lost ? a : b
  const title = isMine ? t.versus.together : t.versus.togetherOf
  if (met.length === 0) {
    return (
      <section className="flex flex-col gap-4">
        <SectionTitle>{title}</SectionTitle>
        <EmptyBox text={t.versus.neverText} title={t.versus.never} />
      </section>
    )
  }
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{title}</SectionTitle>
      <div className="flex items-center gap-4">
        <span className="display text-[60px] leading-[52px]">{met.length}</span>
        <span className="flex flex-col text-nav">
          <span className="font-bold">{t.versus.against(met.length)}</span>
          <span className="font-semibold text-muted">
            {won === lost
              ? t.versus.even(won)
              : t.versus.leads(
                  nameOf(lead),
                  Math.max(won, lost),
                  Math.min(won, lost),
                )}
          </span>
        </span>
      </div>
      <ul className="m-0 list-none p-0">
        {met.map(([game, other]) => (
          // Vu par le deuxième joueur : c'est moi, le plus souvent.
          <GameRow
            game={other}
            key={game.matchId}
            note={t.versus.facing(name(game.championId), scoreOf(game))}
            who={nameOf(b)}
          />
        ))}
      </ul>
    </section>
  )
}

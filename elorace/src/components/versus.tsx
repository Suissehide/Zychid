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

import type { Challenge, Racer } from '../api'
import { compare, duelOf, meetings, picks, type StatKey } from '../challenge'
import { useLanguage } from '../i18n'
import { Duel, usePlayerText } from './duel'
import { GameRow, scoreOf } from './games'

const MAINS = 3

export function FaceToFace({
  challenge,
  wrap,
}: {
  challenge: Challenge
  /** Le contenu tient dans la page ; le duel, lui, va d'un bord à l'autre. */
  wrap: (children: ReactNode) => ReactNode
}) {
  const { t } = useLanguage()
  const me = useMe()
  const textOf = usePlayerText()
  const { players } = challenge
  const duel = duelOf(players, challenge.rankBy, me?.id)
  const mine = players.find(({ id }) => id === me?.id)
  const second = duel?.right ?? mine ?? players[1]
  const first = duel?.left ?? players.find((one) => one !== second)
  const [ids, setIds] = useState([first?.id, second?.id])
  const [a, b] = ids.map((id) => players.find((one) => one.id === id))
  if (!(a && b)) {
    return wrap(<EmptyBox text={t.versus.emptyText} title={t.versus.empty} />)
  }
  const idle = [a, b].find(({ games }) => games.length === 0)
  const { rows, score } = idle
    ? { rows: [], score: [0, 0] as const }
    : compare(a, b)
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
        .map(({ id, displayName }) => (
          <option key={id} value={id}>
            {displayName}
          </option>
        ))}
    </SelectField>
  )
  const side = (one: Racer) => ({
    name: one.displayName,
    champion: one.champion,
    text: textOf(one, me?.id),
  })
  return (
    <>
      {wrap(
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-[260px_260px] lg:gap-4">
          {select(0, t.versus.first)}
          {select(1, t.versus.second)}
        </div>,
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
            title={t.versus.noGames(idle.displayName)}
          />
        ) : (
          <>
            <ul className="m-0 w-full max-w-[1000px] list-none self-center p-0">
              {rows.map((row) => (
                <StatRow
                  better={row.better}
                  key={row.key}
                  stat={row.key}
                  values={row.values}
                />
              ))}
            </ul>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-14">
              <Mains player={a} tone="bg-ink" />
              <Mains player={b} tone="bg-primary" />
              <Meetings
                a={a}
                b={b}
                isMine={[a.id, b.id].includes(me?.id ?? '')}
              />
            </div>
          </>
        ),
      )}
    </>
  )
}

function StatRow({
  stat,
  values,
  better,
}: {
  stat: StatKey
  values: readonly [number, number]
  better: 0 | 1 | null
}) {
  const { t, decimal, percent } = useLanguage()
  const show = (value: number) => {
    if (stat === 'winrate') {
      return percent(value)
    }
    if (stat === 'lp') {
      return `${value > 0 ? '+' : ''}${decimal(value).replace('-', '−')}`
    }
    if (stat === 'tilt') {
      return t.versus.losses(value)
    }
    return stat === 'games' || stat === 'streak' ? value : decimal(value)
  }
  const most = Math.max(...values.map(Math.abs)) || 1
  const half = (side: 0 | 1) => (
    <Half
      isBehind={better !== null && better !== side}
      isBetter={better === side}
      part={Math.abs(values[side]) / most}
      side={side}
      text={show(values[side])}
    />
  )
  return (
    <li className="relative flex gap-1 border-line border-t-2 pt-2.5 pb-3 lg:pt-4">
      <span className="absolute inset-x-0 top-3.5 text-center font-bold text-xs lg:top-6 lg:text-base">
        {t.versus.rows[stat]}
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

function Mains({ player, tone }: { player: Racer; tone: string }) {
  const { t, percent } = useLanguage()
  const { name, tile } = useChampions()
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="m-0 font-bold text-nav">
        {t.versus.mains(player.displayName)}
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

function Meetings({ a, b, isMine }: { a: Racer; b: Racer; isMine: boolean }) {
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
                  lead.displayName,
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
            who={b.displayName}
          />
        ))}
      </ul>
    </section>
  )
}

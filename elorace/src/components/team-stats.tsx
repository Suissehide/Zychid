import { cn } from '@zychid/ui/cn'
import { Bar, StatSection } from '@zychid/ui/figures'
import { useMe } from '@zychid/ui/site/api'
import { Anchor, Scale, Trophy } from 'lucide-react'
import type { ReactNode } from 'react'

import type { Challenge, Racer } from '../api'
import { mineOf, nameOf, sum, winrate } from '../challenge'
import { useLanguage } from '../i18n'
import { gapOf, type Squad, squadsOf, teamRecords } from '../teams'
import { useFaces } from './faces'
import { signed } from './ranking'
import type { RecordItem } from './stats'
import { EmblemTile } from './team'

/** Les équipes comparées, puis ce qu'on retient de chacune. */
export function TeamStats({
  challenge,
  records,
}: {
  challenge: Challenge
  records: (items: RecordItem[]) => ReactNode
}) {
  const { t, percent } = useLanguage()
  const me = useMe()
  const players: Racer[] = challenge.players
  const squads = squadsOf(challenge.teams, players).filter(
    ({ members }) => members.length > 0,
  )
  const mine = mineOf(players, me?.id)?.teamId
  const isUneven = Boolean(gapOf(squads.map(({ members }) => members.length)))
  const items = useTeamRecords(challenge, squads)
  const shared = { squads, mine }
  return (
    <StatSection title={t.teams.stats}>
      <div className="grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-3">
        <Bars
          {...shared}
          fill="bg-ink"
          note={isUneven ? t.teams.eachHint : undefined}
          of={({ total }) => total}
          show={({ total, members }) =>
            isUneven
              ? t.teams.each(
                  signed(total),
                  signed(Math.round(total / members.length)).replace('+', ''),
                )
              : signed(total)
          }
          title={t.teams.lp}
        />
        <Bars
          {...shared}
          fill="bg-win"
          of={winrate}
          show={(squad) => percent(winrate(squad))}
          title={t.teams.winrate[challenge.game]}
        />
        <Bars
          {...shared}
          fill="bg-ink"
          of={playedOf}
          show={(squad) => String(playedOf(squad))}
          title={t.teams.games}
        />
      </div>
      {items.length > 0 && <div className="mt-2">{records(items)}</div>}
    </StatSection>
  )
}

const playedOf = ({ members }: Squad<Racer>) =>
  sum(members, ({ games }) => games.length)

function Bars({
  title,
  squads,
  mine,
  of,
  show,
  fill,
  note,
}: {
  title: string
  squads: Squad<Racer>[]
  mine?: string | null
  of: (squad: Squad<Racer>) => number
  show: (squad: Squad<Racer>) => string
  fill: string
  note?: string
}) {
  const most = Math.max(0, ...squads.map(of)) || 1
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h3 className="display m-0 text-[30px] leading-9">{title}</h3>
      <ol className="m-0 flex list-none flex-col gap-4 p-0">
        {[...squads]
          .sort((a, b) => of(b) - of(a))
          .map((squad) => (
            <li className="flex items-center gap-3" key={squad.id}>
              <EmblemTile
                emblem={squad.emblem}
                size={36}
                tone={squad.id === mine ? 'mine' : 'plain'}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-bold text-nav">
                    {squad.name}
                  </span>
                  <span className="num shrink-0 text-[22px] leading-6">
                    {show(squad)}
                  </span>
                </span>
                <span className="flex">
                  <Bar
                    className={cn(squad.id === mine ? 'bg-primary' : fill)}
                    part={Math.max(0, of(squad)) / most}
                  />
                </span>
              </span>
            </li>
          ))}
      </ol>
      {note && <p className="m-0 text-muted text-sm">{note}</p>}
    </section>
  )
}

function useTeamRecords(
  challenge: Challenge,
  squads: Squad<Racer>[],
): RecordItem[] {
  const { t, percent } = useLanguage()
  const faces = useFaces(challenge.game === 'tft')
  const { carry, dead, steady } = teamRecords(squads)
  return [
    ...(carry
      ? [
          {
            icon: Trophy,
            title: t.teams.carry,
            who: nameOf(carry.player),
            image: faces.tile(carry.player)?.src,
            text: t.teams.carryText(percent(carry.share), carry.squad.name),
          },
        ]
      : []),
    ...(dead
      ? [
          {
            icon: Anchor,
            title: t.teams.dead,
            who: nameOf(dead.player),
            image: faces.tile(dead.player)?.src,
            text:
              dead.player.gain === null
                ? t.teams.deadUnranked
                : t.teams.deadText(signed(dead.player.gain), dead.squad.name),
          },
        ]
      : []),
    ...(steady?.best && steady.worst
      ? [
          {
            icon: Scale,
            title: t.teams.steady,
            who: steady.squad.name,
            emblem: steady.squad.emblem,
            text: t.teams.steadyText(
              steady.gap,
              nameOf(steady.best),
              nameOf(steady.worst),
            ),
          },
        ]
      : []),
  ]
}

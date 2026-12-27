import { cn } from '@zychid/ui/cn'
import { Banner, EmptyBox } from '@zychid/ui/feedback'
import { SelectField } from '@zychid/ui/field'
import { SectionTitle } from '@zychid/ui/layout'
import { useMe } from '@zychid/ui/site/api'
import { useRankName } from '@zychid/ui/site/riot-account'
import { type ReactNode, useState } from 'react'

import type { Challenge, Racer } from '../api'
import { mineOf } from '../challenge'
import { useLanguage } from '../i18n'
import {
  compareTeams,
  gapOf,
  hottestOf,
  type Squad,
  squadsOf,
  type TeamStatKey,
  teamDuel,
} from '../teams'
import { Duel, useTeamSide } from './duel'
import { Portrait, signed } from './ranking'
import { Pickers, StatRow, signedDecimal, type Wrap } from './versus'

/** Deux équipes comparées, puis leurs joueurs du meilleur au moins bon. */
export function TeamFaces({
  challenge,
  toggle,
  wrap,
}: {
  challenge: Challenge
  toggle: ReactNode
  wrap: Wrap
}) {
  const { t } = useLanguage()
  const me = useMe()
  const { rankBy, teams, game } = challenge
  const players: Racer[] = challenge.players
  const sideOf = useTeamSide(players, rankBy)
  const show = useShow()
  const squads = squadsOf(teams, players)
  const mine = mineOf(players, me?.id)?.teamId
  const duel = teamDuel(squads, rankBy, mine)
  const second =
    duel?.right ?? squads.find(({ id }) => id === mine) ?? squads[1]
  const first = duel?.left ?? squads.find((one) => one !== second)
  const [ids, setIds] = useState([first?.id, second?.id])
  const [a, b] = ids.map((id) => squads.find((one) => one.id === id))
  if (!(a && b)) {
    return wrap(toggle)
  }
  const idle = [a, b].find(({ wins, losses }) => wins + losses === 0)
  const { rows, score } = idle
    ? { rows: [], score: [0, 0] as const }
    : compareTeams(a, b, { isTft: game === 'tft' })
  const gap = gapOf([a.members.length, b.members.length])
  const select = (side: 0 | 1, label: string) => (
    <SelectField
      label={label}
      onChange={(event) =>
        setIds(side ? [a.id, event.target.value] : [event.target.value, b.id])
      }
      value={side ? b.id : a.id}
    >
      {squads
        .filter(({ id }) => id !== (side ? a.id : b.id))
        .map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
    </SelectField>
  )
  return (
    <>
      {wrap(
        <Pickers toggle={toggle}>
          {select(0, t.teams.one)}
          {select(1, t.teams.two)}
        </Pickers>,
      )}
      <Duel
        left={sideOf(a, a.id === mine)}
        right={sideOf(b, b.id === mine)}
        score={idle ? 'VS' : t.versus.score(...score)}
        text={idle ? undefined : t.versus.onStats}
      />
      {wrap(
        <div className="flex w-full max-w-[1000px] flex-col gap-8 self-center lg:gap-12">
          {gap && (
            <Banner title={t.teams.against(a.members.length, b.members.length)}>
              {t.teams.unevenVersus}
            </Banner>
          )}
          {idle ? (
            <EmptyBox
              text={t.teams.noTeamGames}
              title={t.teams.notPlayed(idle.name)}
            />
          ) : (
            <ul className="m-0 list-none p-0">
              {rows.map(({ key, better, values }) => (
                <StatRow
                  better={better}
                  key={key}
                  label={
                    key === 'winrate'
                      ? t.teams.winrate[game]
                      : t.teams.rows[key]
                  }
                  show={(value, side) => show(key, value, side ? b : a)}
                  values={values}
                />
              ))}
            </ul>
          )}
          <Members a={a} b={b} />
        </div>,
      )}
    </>
  )
}

function useShow() {
  const { t, decimal, percent } = useLanguage()
  return (key: TeamStatKey, value: number, squad: Squad<Racer>) => {
    const shown: Record<TeamStatKey, () => string> = {
      total: () => signed(value),
      each: () => signed(Math.round(value)),
      lp: () => signedDecimal(decimal(value), value),
      winrate: () => percent(value),
      average: () => decimal(value),
      games: () => String(value),
      streak: () => {
        const player = hottestOf(squad)?.player
        return player && value > 0
          ? t.teams.withWho(String(value), player.displayName)
          : String(value)
      },
    }
    return shown[key]()
  }
}

function Members({ a, b }: { a: Squad<Racer>; b: Squad<Racer> }) {
  const { t } = useLanguage()
  const count = Math.max(a.members.length, b.members.length)
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>{t.teams.members}</SectionTitle>
      <p className="m-0 text-muted text-nav">{t.teams.membersText}</p>
      <ol className="m-0 list-none p-0">
        {Array.from({ length: count }, (_, index) => index).map((index) => {
          const one = a.members[index]
          const two = b.members[index]
          return (
            <li
              className="grid min-h-[72px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-line border-t-2 py-2.5"
              key={one?.id ?? two?.id}
            >
              <Fighter player={one} />
              <span className="num flex items-center gap-2 text-[24px] lg:text-[36px]">
                {gainText(one)}
                <span className="font-sans font-semibold text-muted text-xs">
                  LP
                </span>
                {gainText(two)}
              </span>
              <Fighter isRight player={two} />
            </li>
          )
        })}
      </ol>
    </section>
  )
}

const gainText = (player?: Racer) =>
  typeof player?.gain === 'number' ? signed(player.gain) : '–'

function Fighter({ player, isRight }: { player?: Racer; isRight?: boolean }) {
  const { t } = useLanguage()
  const rankName = useRankName()
  return (
    <span
      className={cn(
        'flex min-w-0 items-center gap-2.5',
        isRight && 'flex-row-reverse text-right',
      )}
    >
      {player ? (
        <>
          <span className="max-lg:hidden">
            <Portrait row={player} size={64} />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="display truncate text-[24px] leading-7 lg:text-[40px] lg:leading-[42px]">
              {player.displayName}
            </span>
            <span className="truncate font-semibold text-muted text-xs lg:text-nav">
              {player.rank ? rankName(player.rank) : t.account.unranked}
            </span>
          </span>
        </>
      ) : (
        <span className="font-bold text-muted">{t.teams.nobody}</span>
      )}
    </span>
  )
}

import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionPortrait } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Avatar, KeyFigure, Note, Tag } from '@zychid/ui/data'
import type { RiotAccount } from '@zychid/ui/site/api'
import { useChampions } from '@zychid/ui/site/champions'
import { Flag, X } from 'lucide-react'

import { type RunCard as Card, DEFAULTS, type Settings } from '../api'
import { useLanguage } from '../i18n'
import { aliveCount, byUrgency, portraitState, useStatus } from './team'

const SHOWN = 6

/** Ce qui distingue le run des réglages de base. */
export function useModes() {
  const { t } = useLanguage()
  return ({ settings, isSoul }: Pick<Card, 'settings' | 'isSoul'>) => {
    const { starters, loyalty, energy, role } = settings
    return [
      isSoul && t.modes.soul,
      settings.isHardcore && t.modes.hardcore,
      role && t.modes.mono(t.roles[role]),
      settings.isShared && t.modes.shared,
      starters !== DEFAULTS.starters && t.modes.starters(starters),
      loyalty !== DEFAULTS.loyalty && t.modes.loyalty(loyalty),
      energy !== DEFAULTS.energy && t.modes.energy(energy),
    ].filter((one) => typeof one === 'string')
  }
}

export function StatusTag({
  run,
}: {
  run: Pick<Card, 'endedAt'> & { isWaiting?: boolean }
}) {
  const { t } = useLanguage()
  if (run.isWaiting) {
    return <Tag kind="upcoming">{t.status.waiting}</Tag>
  }
  return run.endedAt ? (
    <Tag kind="done">{t.status.done}</Tag>
  ) : (
    <Tag kind="active">{t.status.active}</Tag>
  )
}

export function Figures({
  run,
  size,
}: {
  run: Pick<Card, 'wins' | 'captures' | 'team' | 'storage'>
  size?: 'sm' | 'md' | 'page' | 'lg'
}) {
  const { t } = useLanguage()
  return (
    <>
      <KeyFigure label={t.wins(run.wins)} size={size} value={run.wins} />
      <KeyFigure
        label={t.captures(run.captures)}
        size={size}
        value={run.captures}
      />
      <KeyFigure
        label={t.alive(aliveCount(run))}
        size={size}
        value={aliveCount(run)}
      />
    </>
  )
}

function Portraits({ run }: { run: Card }) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const status = useStatus()
  const portraits = run.endedAt
    ? [...run.fallen].reverse().map((one) => ({
        ...one,
        state: one.cause === 'left' ? ('left' as const) : ('dead' as const),
        text:
          one.cause === 'left'
            ? t.grave.left(one.game)
            : t.grave[one.cause](one.game),
      }))
    : byUrgency(run.team).map((one) => ({
        ...one,
        state: portraitState(one),
        text: status(one, aliveCount(run) === 1).text,
      }))
  const rest = portraits.length - SHOWN
  return (
    <span className="flex items-center gap-1.5">
      {portraits.slice(0, SHOWN).map((one) => (
        <ChampionPortrait
          key={one.championId}
          label={`${name(one.championId)}, ${one.text}`}
          name={name(one.championId)}
          size={44}
          src={tile(one.championId)}
          state={one.state}
        />
      ))}
      {rest > 0 && <span className="num pl-1 text-[20px]">+{rest}</span>}
    </span>
  )
}

export function RunCard({
  run,
  showPlayer,
}: {
  run: Card
  showPlayer?: boolean
}) {
  const { t, day, ago } = useLanguage()
  const { name } = useChampions()
  const last = run.lastGame
  const modes = useModes()(run)
  const dates = run.endedAt
    ? t.runs.ended(day(run.endedAt))
    : t.runs.started(day(run.startedAt))
  return (
    <Link
      className={cn(
        'flex flex-col gap-3.5 border-2 p-4 text-ink no-underline',
        run.endedAt
          ? 'border-line bg-ground hover:border-muted'
          : 'border-surface bg-surface hover:border-line',
      )}
      params={{ runId: run.id }}
      to="/runs/$runId"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="flex min-w-0 flex-col">
          <span
            className={cn(
              'display break-words text-[34px] leading-[34px]',
              run.endedAt && 'text-muted',
            )}
          >
            {run.name}
          </span>
          <span className="font-semibold text-muted text-xs">
            {showPlayer ? t.runs.by(run.player.displayName) : dates}
          </span>
          {modes.length > 0 && (
            <span className="font-semibold text-xs">{modes.join(', ')}</span>
          )}
        </span>
        <StatusTag run={run} />
      </span>
      <Portraits run={run} />
      <span className="flex justify-between gap-3">
        <Figures run={run} size="sm" />
      </span>
      {(!run.endedAt || showPlayer) && (
        <span className="border-line border-t-2 pt-3">
          {last ? (
            <Note
              className={last.win ? 'text-win' : 'text-loss'}
              icon={last.win ? Flag : X}
            >
              {last.win
                ? t.game.winWith(name(last.championId))
                : t.game.lossWith(name(last.championId))}
              , {ago(last.endedAt)}
            </Note>
          ) : (
            <span className="font-semibold text-muted text-sm">
              {t.runs.noGame}
            </span>
          )}
        </span>
      )}
    </Link>
  )
}

export const RunGrid = ({
  runs,
  showPlayer,
  className,
}: {
  runs: Card[]
  showPlayer?: boolean
  className?: string
}) => (
  <div
    className={cn(
      'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3',
      className,
    )}
  >
    {runs.map((run) => (
      <RunCard key={run.id} run={run} showPlayer={showPlayer} />
    ))}
  </div>
)

export interface RankedRun {
  id: string
  name: string
  player: { id: string; displayName: string; avatarUrl: string | null }
  wins: number
  captures: number
  alive: number
  endedAt: string | null
  isWaiting?: boolean
  /** Absents de l'exemple de la page d'accueil. */
  settings?: Settings
  isSoul?: boolean
}

export function Ranking({
  runs,
  mine,
  linked = true,
}: {
  runs: RankedRun[]
  /** Joueur dont la ligne est surlignée. */
  mine?: string
  linked?: boolean
}) {
  const { t } = useLanguage()
  const head = t.groups.columns
  const modes = useModes()
  const modesOf = ({ settings, isSoul = false }: RankedRun) =>
    settings ? modes({ settings, isSoul }).join(', ') : ''
  const nameOf = (run: RankedRun) =>
    linked ? (
      <Link
        className="font-semibold text-inherit no-underline after:absolute after:inset-0"
        params={{ runId: run.id }}
        to="/runs/$runId"
      >
        {run.name}
      </Link>
    ) : (
      <span className="font-semibold">{run.name}</span>
    )
  return (
    <>
      <table className="hidden w-full border-collapse text-left lg:table">
        <thead className="text-muted text-xs">
          <tr>
            {Object.values(head).map((label) => (
              <th className="px-5 py-2 font-semibold" key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {runs.map((run, index) => {
            const isMine = run.player.id === mine
            return (
              <tr
                className={cn(
                  'relative h-[70px] border-line border-t-2',
                  isMine
                    ? 'on-flat bg-primary text-ground'
                    : linked && 'hover:bg-surface',
                )}
                key={run.id}
              >
                <td className="display px-5 text-[44px] leading-none">
                  {index + 1}
                </td>
                <td className="px-5">
                  <span className="flex items-center gap-3">
                    <Avatar
                      name={run.player.displayName}
                      url={run.player.avatarUrl}
                    />
                    <span className="display wrap-anywhere text-[32px] leading-8">
                      {run.player.displayName}
                    </span>
                    {isMine && linked && (
                      <span className="bg-ground px-2 py-0.5 font-bold text-ink text-xs">
                        {t.me}
                      </span>
                    )}
                  </span>
                </td>
                <td className="wrap-anywhere px-5 text-nav">
                  {nameOf(run)}
                  <span className="block text-xs">{modesOf(run)}</span>
                </td>
                {[run.wins, run.captures, run.alive].map((value, column) => (
                  <td
                    className="num px-5 text-[30px]"
                    key={['wins', 'captures', 'alive'][column]}
                  >
                    {value}
                  </td>
                ))}
                <td className="px-5">
                  <StatusTag run={run} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <ol className="-mx-5 m-0 list-none p-0 lg:hidden">
        {runs.map((run, index) => (
          <li
            className={cn(
              'relative flex min-h-[70px] items-center gap-3 border-line border-t-2 px-5 py-2',
              run.player.id === mine && 'on-flat bg-primary text-ground',
            )}
            key={run.id}
          >
            <span className="display w-5 text-[36px] leading-none">
              {index + 1}
            </span>
            <Avatar name={run.player.displayName} url={run.player.avatarUrl} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="display truncate text-[28px] leading-7">
                {run.player.displayName}
              </span>
              <span className="truncate text-xs">
                {nameOf(run)},{' '}
                {run.endedAt
                  ? t.status.done.toLowerCase()
                  : `${run.alive} ${t.alive(run.alive)}`}
              </span>
              <span className="truncate text-xs">{modesOf(run)}</span>
            </span>
            <span className="flex flex-col text-xs">
              <span className="num text-[24px] leading-[26px]">{run.wins}</span>
              {t.wins(run.wins)}
            </span>
            <span className="flex w-[52px] flex-col text-xs">
              <span className="num text-[24px] leading-[26px]">
                {run.captures}
              </span>
              {t.captures(run.captures)}
            </span>
          </li>
        ))}
      </ol>
    </>
  )
}

export function EngagedRun({ account }: { account: RiotAccount }) {
  const { t } = useLanguage()
  const [run] = account.activeRuns
  return run ? (
    <Button asChild className="self-end" size="sm">
      <Link params={{ runId: run.id }} to="/runs/$runId">
        {t.home.see(run.name)}
      </Link>
    </Button>
  ) : null
}

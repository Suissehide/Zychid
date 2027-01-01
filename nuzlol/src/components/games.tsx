import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Note } from '@zychid/ui/data'
import { useChampions } from '@zychid/ui/site/champions'
import {
  Dices,
  DoorOpen,
  Flag,
  Link2,
  Lock,
  Minus,
  Skull,
  X,
} from 'lucide-react'
import { useState } from 'react'

import type { Game, RunEvent } from '../api'
import { useLanguage } from '../i18n'

const FIRST_ROWS = 6

export function Result({ game, text }: { game: Game; text?: string }) {
  const { t } = useLanguage()
  if (game.remake) {
    return (
      <Note className="text-muted" icon={Minus}>
        {t.game.remake}
      </Note>
    )
  }
  return (
    <Note
      className={`font-bold ${game.win ? 'text-win' : 'text-loss'}`}
      icon={game.win ? Flag : X}
    >
      {text ?? (game.win ? t.game.win : t.game.loss)}
    </Note>
  )
}

const ICONS = {
  captured: Dices,
  died: Skull,
  left: DoorOpen,
  linked: Link2,
  locked: Lock,
  over: Skull,
}

/** Ce que la partie a changé dans l'équipe. */
export function Effects({ game }: { game: Game }) {
  const chance = useRoulette(game)
  const { t } = useLanguage()
  const { name } = useChampions()
  const events = game.events.filter(
    (event): event is RunEvent & { type: Exclude<RunEvent['type'], 'over'> } =>
      event.type !== 'over',
  )
  if (events.length === 0 && !chance) {
    return (
      <Note className="text-muted" icon={Minus}>
        {t.game.noEffect}
      </Note>
    )
  }
  return (
    <span className="flex flex-col gap-0.5">
      {events.map((event) => (
        <Note
          className={event.type === 'captured' ? 'text-ok' : 'text-ink'}
          icon={ICONS[event.type]}
          key={`${event.type}${event.championId}`}
        >
          {t.game[event.type](name(event.championId))}
        </Note>
      ))}
      {chance && (
        <Note className={chance.className} icon={Dices}>
          {chance.text}
        </Note>
      )}
    </span>
  )
}

/** Une roulette pas encore lancée, vide ou perdue ; rien si elle a déjà donné. */
function useRoulette({ roulette, win, kills, assists }: Game) {
  const { t } = useLanguage()
  if (!roulette || roulette.isSpun) {
    return null
  }
  if (!win) {
    return {
      text: t.roulette.lost,
      className: 'text-muted',
      detail: t.roulette.lostText,
    }
  }
  if (roulette.candidates.length > 0) {
    return { text: t.roulette.waiting, className: 'text-primary' }
  }
  return {
    text: t.roulette.empty,
    className: 'text-muted',
    // Sans kill mais avec des assists, l'autre réglage aurait rempli la roulette.
    detail: `${kills ? t.roulette.nobodyNew : t.roulette.noKill}.`,
    hint: kills === 0 && assists > 0 ? t.roulette.tryAssists : null,
  }
}

function useHeadline() {
  const { t } = useLanguage()
  const { name } = useChampions()
  return (game: Game) => {
    const lost = game.events.filter(
      ({ type }) => type === 'died' || type === 'left' || type === 'linked',
    )
    const [first] = lost
    if (lost.length > 1) {
      return lost.length === 2 ? t.game.twoLost : t.game.manyLost
    }
    if (first) {
      const who = name(first.championId)
      return first.type === 'left' ? t.game.leaves(who) : t.game.ko(who)
    }
    const captured = game.events.find(({ type }) => type === 'captured')
    if (captured) {
      return t.game.joins(name(captured.championId))
    }
    const played = name(game.championId)
    return game.win ? t.game.winWith(played) : t.game.lossWith(played)
  }
}

export function GameCard({ game }: { game: Game }) {
  const chance = useRoulette(game)
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const headline = useHeadline()
  const result = game.win ? t.game.win : t.game.loss
  // Gagnée avec un champion de l'équipe, sans roulette ni rien d'autre à dire.
  const isPlain =
    game.win &&
    !game.remake &&
    !game.roulette &&
    game.events.length === 0 &&
    game.team.includes(game.championId)
  return (
    <article className="flex min-h-[132px] bg-surface">
      <ChampionImage
        className="w-28 shrink-0"
        name={name(game.championId)}
        src={tile(game.championId)}
      />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <Result
            game={game}
            text={
              game.number === null
                ? undefined
                : t.game.numbered(result, game.number)
            }
          />
          <Score game={game} />
        </div>
        <span className="display text-[28px] leading-[30px]">
          {isPlain ? t.roulette.none : headline(game)}
        </span>
        {isPlain ? (
          <Note className="text-muted" icon={Minus}>
            {t.roulette.next}
          </Note>
        ) : (
          <Effects game={game} />
        )}
        {(chance?.detail || isPlain) && (
          <span className="text-muted text-xs">
            {isPlain ? t.roulette.stillCounts : chance?.detail} {chance?.hint}
          </span>
        )}
      </div>
    </article>
  )
}

/** Une roulette gagnée attend d'être lancée. */
export function SpinCard({ runId, game }: { runId: string; game: Game }) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const candidates = game.roulette?.candidates ?? []
  return (
    <section className="flex flex-col gap-3.5 border-4 border-primary bg-surface p-4">
      <div className="flex flex-col gap-1">
        <h2 className="display m-0 text-[32px] leading-8">
          {t.roulette.waiting}
        </h2>
        <span className="font-semibold text-muted text-sm">
          {t.roulette.inside(candidates.length)}
        </span>
      </div>
      <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
        {candidates.map(({ championId }) => (
          <li key={championId}>
            <ChampionImage
              className="size-11"
              name={name(championId)}
              src={tile(championId)}
            />
            <span className="sr-only">{name(championId)}</span>
          </li>
        ))}
      </ul>
      <Button asChild>
        <Link
          params={{ runId, matchId: game.matchId }}
          to="/runs/$runId/roulette/$matchId"
        >
          <Dices aria-hidden />
          {t.roulette.spin}
        </Link>
      </Button>
      <span className="text-muted text-sm">{t.roulette.noRush}</span>
    </section>
  )
}

export const Score = ({
  game,
  className,
}: {
  game: Game
  className?: string
}) => (
  <span className={cn('num text-[20px] leading-6', className)}>
    {game.kills}/{game.deaths}/{game.assists}
  </span>
)

export function History({ games }: { games: Game[] }) {
  const { t, dateTime } = useLanguage()
  const { name, tile } = useChampions()
  const [all, setAll] = useState(false)
  const shown = all ? games : games.slice(0, FIRST_ROWS)
  const head = t.run.columns
  return (
    <div className="flex flex-col items-start gap-4">
      <table className="hidden w-full border-collapse text-left lg:table">
        <thead className="text-muted text-xs">
          <tr>
            {Object.values(head).map((label) => (
              <th
                className="px-5 py-2 font-semibold first:pl-5"
                key={label}
                scope="col"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((game) => (
            <tr className="h-[60px] border-line border-t-2" key={game.matchId}>
              <td className="px-5">
                <Result game={game} />
              </td>
              <td className="px-5">
                <span className="flex items-center gap-3 font-bold text-nav">
                  <ChampionImage
                    className="size-10"
                    name={name(game.championId)}
                    src={tile(game.championId)}
                  />
                  {name(game.championId)}
                </span>
              </td>
              <td className="px-5">
                <Score game={game} />
              </td>
              <td className="whitespace-nowrap px-5 font-semibold text-sm">
                {t.game.minutes(Math.round(game.duration / 60))}
              </td>
              <td className="px-5 py-2">
                <Effects game={game} />
              </td>
              <td className="px-5 text-muted text-sm">
                {dateTime(game.endedAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="m-0 w-full list-none p-0 lg:hidden">
        {shown.map((game) => (
          <li
            className="flex gap-3.5 border-line border-t-2 py-3.5"
            key={game.matchId}
          >
            <ChampionImage
              className="size-14 shrink-0"
              name={name(game.championId)}
              src={tile(game.championId)}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex flex-wrap items-center justify-between gap-x-2">
                <Result game={game} />
                <span className="text-muted text-xs">
                  {dateTime(game.endedAt)}
                </span>
              </div>
              <span className="flex items-baseline gap-2.5 font-bold text-nav">
                {name(game.championId)}
                <Score game={game} />
                <span className="font-medium text-muted text-xs">
                  {t.game.minutes(Math.round(game.duration / 60))}
                </span>
              </span>
              <Effects game={game} />
            </div>
          </li>
        ))}
      </ul>
      {shown.length < games.length && (
        <Button
          className="max-lg:w-full"
          onClick={() => setAll(true)}
          variant="secondary"
        >
          {t.run.all(games.length)}
        </Button>
      )}
    </div>
  )
}

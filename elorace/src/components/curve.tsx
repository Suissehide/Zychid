import { cn } from '@zychid/ui/cn'
import { useRankName } from '@zychid/ui/site/riot-account'
import { type PointerEvent, useState } from 'react'

import type { Racer, RankBy } from '../api'
import { APEX, nameOf, pointsOf, rankAt, scaleOf, smooth } from '../challenge'
import { useLanguage } from '../i18n'
import { fullRank, type Squad, teamCurve } from '../teams'
import { signed } from './ranking'
import { useDates } from './time'

export type Curved = Pick<Racer, 'id' | 'displayName' | 'alias' | 'curve'>

interface Point {
  at: number
  points: number
}
interface Trace {
  id: string
  /** Au bout de la courbe. */
  name: string
  /** En entier, dans le choix et dans la bulle. */
  fullName: string
  points: Point[]
}
interface Frame {
  from: number
  to: number
  /** Ma ligne. */
  meId?: string
  /** Suivi au départ, à la place du premier. */
  rivalId?: string
  empty?: string
  /** Un nouveau set a fait baisser tous les rangs : la courbe s'y coupe. */
  cut?: { at: number; label: string }
}

/** Une courbe garde un point par trentième du défi : à peu près un par jour. */
const POINTS = 30
/** Écart entre deux noms en bout de courbe, en % de la hauteur. */
const NAME_GAP = 10

const TONES = {
  me: { path: 'stroke-primary', width: 5, text: 'text-primary' },
  first: { path: 'stroke-ink', width: 3, text: 'text-ink' },
  second: { path: 'stroke-muted', width: 3, text: 'text-muted' },
}

/** Comment écrire des points : un rang entier sur l'axe, avec ses LP dans la bulle. */
function useRankText() {
  const { t } = useLanguage()
  const rankName = useRankName()
  return {
    tick: (points: number) =>
      points > APEX
        ? t.lp(points - APEX)
        : rankName({ ...rankAt(points), leaguePoints: 0 }),
    full: (points: number) => {
      const rank = fullRank(points)
      return `${rankName(rank)}, ${t.lp(rank.leaguePoints ?? 0)}`
    },
  }
}

export function RankCurve({
  players,
  ...frame
}: Frame & { players: Curved[] }) {
  const { t } = useLanguage()
  return (
    <Curves
      {...frame}
      floor={0}
      hint={t.challenge.curveHint}
      text={useRankText()}
      traces={players.map((player) => ({
        id: player.id,
        name: players.some(
          (one) => one !== player && one.displayName === player.displayName,
        )
          ? (player.alias ?? player.displayName)
          : player.displayName,
        fullName: nameOf(player),
        points: player.curve.map((reading) => ({
          at: reading.at,
          points: pointsOf(reading),
        })),
      }))}
    />
  )
}

/** Une courbe par équipe : ses LP additionnés, ou son rang moyen. */
export function TeamCurve({
  squads,
  rankBy,
  ...frame
}: Frame & { squads: Squad<Racer>[]; rankBy: RankBy }) {
  const { t } = useLanguage()
  const rankText = useRankText()
  const isFinal = rankBy === 'final'
  const lpText = {
    tick: signed,
    full: (points: number) => `${signed(points)} LP`,
  }
  return (
    <Curves
      {...frame}
      floor={isFinal ? 0 : Number.NEGATIVE_INFINITY}
      hint={t.teams.curveHint}
      text={isFinal ? rankText : lpText}
      traces={squads.map((squad) => ({
        id: squad.id,
        name: squad.name,
        fullName: squad.name,
        points: teamCurve(squad, rankBy),
      }))}
    />
  )
}

function Curves({
  traces,
  from,
  to,
  meId,
  rivalId,
  empty,
  cut,
  floor,
  hint,
  text,
}: Frame & {
  traces: Trace[]
  /** Sous quoi l'échelle ne descend pas. */
  floor: number
  hint: string
  text: Record<'tick' | 'full', (points: number) => string>
}) {
  const { t } = useLanguage()
  const { axis } = useDates()
  const [picked, setPicked] = useState<string>()
  const [near, setNear] = useState<{ trace: Trace; point: Point }>()
  const drawn = empty ? [] : traces.filter(({ points }) => points.length > 0)
  const others = drawn.filter(({ id }) => id !== meId)
  const lead = others.find(({ id }) => id === (picked ?? rivalId)) ?? others[0]
  // Trois courbes au plus : au-delà, on ne suit plus personne.
  const shown = [
    { trace: drawn.find(({ id }) => id === meId), tone: TONES.me },
    { trace: lead, tone: TONES.first },
    { trace: others.find((one) => one !== lead), tone: TONES.second },
  ].flatMap(({ trace, tone }) =>
    trace
      ? [
          {
            trace,
            tone,
            parts: split(trace.points, cut?.at).map((part) =>
              smooth(part, (to - from) / POINTS),
            ),
          },
        ]
      : [],
  )
  const { min, max, lines } = scaleOf(
    shown.flatMap(({ parts }) => parts.flat().map(({ points }) => points)),
    floor,
  )
  const x = (at: number) =>
    Math.min(100, Math.max(0, ((at - from) / (to - from)) * 100))
  const y = (points: number) => (1 - (points - min) / (max - min)) * 100
  const names = namesOf(shown, x, y)
  const dates = axis(from, to)
  // Sur téléphone, une seule date entre les deux bouts, et loin d'eux.
  const middle = dates.find(({ part }) => part > 0.3 && part < 0.7)?.at

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const px = event.clientX - box.left
    const py = event.clientY - box.top
    const nearest = shown
      .flatMap(({ trace, parts }) =>
        parts.flat().map((point) => ({
          trace,
          point,
          far: Math.hypot(
            (x(point.at) / 100) * box.width - px,
            (y(point.points) / 100) * box.height - py,
          ),
        })),
      )
      .sort((a, b) => a.far - b.far)
    setNear(nearest[0])
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="pr-[84px] pl-[78px] lg:pr-[100px]">
        <div
          className="relative my-3 h-[230px] touch-pan-y lg:h-[340px]"
          onPointerLeave={() => setNear(undefined)}
          onPointerMove={follow}
        >
          {lines.map((points) => (
            <div
              className="absolute inset-x-0 border-line border-t-2"
              key={points}
              style={{ top: `${y(points)}%` }}
            >
              <span className="absolute -top-[10px] -left-[78px] whitespace-nowrap font-semibold text-muted text-xs">
                {text.tick(points)}
              </span>
            </div>
          ))}
          {cut && (
            <span
              aria-hidden
              className="absolute inset-y-0 w-2.5 -translate-x-1/2 bg-raised lg:w-3.5"
              style={{ left: `${x(cut.at)}%` }}
            />
          )}
          <svg
            aria-label={t.challenge.curveOf(
              shown.map(({ trace }) => trace.fullName).join(', '),
            )}
            className="absolute inset-0 size-full overflow-visible"
            preserveAspectRatio="none"
            role="img"
            viewBox="0 0 100 100"
          >
            {/* La mienne en dernier, par-dessus les autres. */}
            {[...shown].reverse().map(({ trace, tone, parts }) => {
              const line = parts
                .map(
                  (part) =>
                    `M${part
                      .map(({ at, points }) => `${x(at)} ${y(points)}`)
                      .join('L')}`,
                )
                .join('')
              return (
                <g fill="none" key={trace.id} strokeLinejoin="round">
                  {shown.length > 1 && (
                    // Un liseré du fond sépare les courbes qui se croisent.
                    <path
                      className="stroke-ground"
                      d={line}
                      strokeWidth={tone.width + 5}
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                  <path
                    className={tone.path}
                    d={line}
                    strokeDasharray={tone === TONES.second ? '7 5' : undefined}
                    strokeWidth={tone.width}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              )
            })}
          </svg>
          {names.map(({ trace, tone, left, top, nameTop }) => (
            <span className={tone.text} key={trace.id}>
              <span
                aria-hidden
                className="absolute size-2.5 -translate-1/2 bg-current"
                style={{ left: `${left}%`, top: `${top}%` }}
              />
              <span
                aria-hidden
                className="absolute max-w-[84px] -translate-y-1/2 truncate pl-3 font-bold text-nav lg:max-w-[130px] lg:text-base"
                style={{ left: `${left}%`, top: `${nameTop}%` }}
              >
                {trace.name}
              </span>
            </span>
          ))}
          {empty && (
            <span className="absolute top-1/2 left-0 bg-surface px-3.5 py-2 font-bold text-nav">
              {empty}
            </span>
          )}
          {near && (
            <Tooltip
              at={near.point.at}
              left={x(near.point.at)}
              name={near.trace.fullName}
              text={text.full(near.point.points)}
              top={y(near.point.points)}
            />
          )}
        </div>
        <div className="relative h-5 font-semibold text-muted text-xs">
          {dates.map(({ at, part, label }, index, all) => (
            <span
              className={cn(
                'absolute whitespace-nowrap',
                index > 0 && index < all.length - 1 && '-translate-x-1/2',
                index > 0 &&
                  index < all.length - 1 &&
                  at !== middle &&
                  'max-lg:hidden',
              )}
              key={at}
              style={
                index === all.length - 1
                  ? { right: 0 }
                  : { left: `${part * 100}%` }
              }
            >
              {label}
            </span>
          ))}
        </div>
      </div>
      {cut && (
        <span className="flex items-center gap-2 font-semibold text-sm">
          <span aria-hidden className="h-[18px] w-3.5 bg-raised" />
          {cut.label}
        </span>
      )}
      {others.length > 2 && (
        <fieldset className="m-0 flex flex-wrap gap-1.5 border-0 p-0">
          <legend className="mb-2 p-0 text-muted text-sm">{hint}</legend>
          {others.map((trace) => (
            <button
              aria-pressed={trace === lead}
              className="min-h-11 border border-line bg-transparent px-3 font-semibold text-muted text-sm hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ground lg:min-h-9"
              key={trace.id}
              onClick={() => setPicked(trace.id)}
              type="button"
            >
              {trace.fullName}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  )
}

/** La courbe avant et après la coupure. */
const split = (curve: Point[], at = Number.POSITIVE_INFINITY) =>
  [
    curve.filter((point) => point.at < at),
    curve.filter((point) => point.at >= at),
  ].filter((part) => part.length > 0)

/** Les noms en bout de courbe, écartés quand deux courbes finissent ensemble. */
function namesOf<T extends { trace: Trace }>(
  shown: T[],
  x: (at: number) => number,
  y: (points: number) => number,
) {
  let last = Number.NEGATIVE_INFINITY
  return shown
    .flatMap((one) => {
      const end = one.trace.points.at(-1)
      return end ? [{ ...one, left: x(end.at), top: y(end.points) }] : []
    })
    .sort((a, b) => a.top - b.top)
    .map((one) => {
      last = Math.max(one.top, last + NAME_GAP)
      return { ...one, nameTop: last }
    })
}

function Tooltip({
  name,
  at,
  text,
  left,
  top,
}: {
  name: string
  at: number
  text: string
  left: number
  top: number
}) {
  const { day } = useDates()
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-10 flex flex-col whitespace-nowrap border-2 border-line bg-surface px-3 py-2 text-sm"
      style={{
        top: `${top}%`,
        ...(left > 50 ? { right: `${100 - left}%` } : { left: `${left}%` }),
        transform: `translate(${left > 50 ? -12 : 12}px, ${top > 50 ? 'calc(-100% - 12px)' : '12px'})`,
      }}
    >
      <span className="font-bold">
        {name}, {day(at)}
      </span>
      <span className="font-semibold text-muted">{text}</span>
    </div>
  )
}

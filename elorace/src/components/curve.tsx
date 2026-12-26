import { cn } from '@zychid/ui/cn'
import { useRankName } from '@zychid/ui/site/riot-account'
import { type PointerEvent, useState } from 'react'

import type { Racer, Reading } from '../api'
import { APEX, nameOf, pointsOf, rankAt, scaleOf, smooth } from '../challenge'
import { useLanguage } from '../i18n'
import { useDates } from './time'

export type Curved = Pick<Racer, 'id' | 'displayName' | 'alias' | 'curve'>

/** Une courbe garde un point par trentième du défi : à peu près un par jour. */
const POINTS = 30
/** Écart entre deux noms en bout de courbe, en % de la hauteur. */
const NAME_GAP = 10

const TONES = {
  me: { path: 'stroke-primary', width: 5, text: 'text-primary' },
  first: { path: 'stroke-ink', width: 3, text: 'text-ink' },
  second: { path: 'stroke-muted', width: 3, text: 'text-muted' },
}

export function RankCurve({
  players,
  from,
  to,
  meId,
  rivalId,
  empty,
  cut,
}: {
  players: Curved[]
  from: number
  to: number
  /** Ma ligne. */
  meId?: string
  /** Suivi au départ, à la place du premier. */
  rivalId?: string
  empty?: string
  /** Un nouveau set a fait baisser tous les rangs : la courbe s'y coupe. */
  cut?: { at: number; label: string }
}) {
  const { t } = useLanguage()
  const { axis } = useDates()
  const rankName = useRankName()
  const [picked, setPicked] = useState<string>()
  const [near, setNear] = useState<{ player: Curved; reading: Reading }>()
  const drawn = empty ? [] : players.filter(({ curve }) => curve.length > 0)
  const others = drawn.filter(({ id }) => id !== meId)
  const lead = others.find(({ id }) => id === (picked ?? rivalId)) ?? others[0]
  // Trois courbes au plus : au-delà, on ne suit plus personne.
  const shown = [
    { player: drawn.find(({ id }) => id === meId), tone: TONES.me },
    { player: lead, tone: TONES.first },
    { player: others.find((one) => one !== lead), tone: TONES.second },
  ].flatMap(({ player, tone }) =>
    player
      ? [
          {
            player,
            tone,
            parts: split(player.curve, cut?.at).map((part) =>
              smooth(part, (to - from) / POINTS),
            ),
          },
        ]
      : [],
  )
  const { min, max, lines } = scaleOf(
    shown.flatMap(({ parts }) => parts.flat().map(pointsOf)),
  )
  const x = (at: number) =>
    Math.min(100, Math.max(0, ((at - from) / (to - from)) * 100))
  const y = (points: number) => (1 - (points - min) / (max - min)) * 100
  const names = namesOf(shown, x, y)

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const px = event.clientX - box.left
    const py = event.clientY - box.top
    const readings = shown
      .flatMap(({ player, parts }) =>
        parts.flat().map((reading) => ({
          player,
          reading,
          far: Math.hypot(
            (x(reading.at) / 100) * box.width - px,
            (y(pointsOf(reading)) / 100) * box.height - py,
          ),
        })),
      )
      .sort((a, b) => a.far - b.far)
    setNear(readings[0])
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
                {points > APEX
                  ? t.lp(points - APEX)
                  : rankName({ ...rankAt(points), leaguePoints: 0 })}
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
              shown.map(({ player }) => nameOf(player)).join(', '),
            )}
            className="absolute inset-0 size-full overflow-visible"
            preserveAspectRatio="none"
            role="img"
            viewBox="0 0 100 100"
          >
            {/* La mienne en dernier, par-dessus les autres. */}
            {[...shown].reverse().map(({ player, tone, parts }) => {
              const line = parts
                .map(
                  (part) =>
                    `M${part
                      .map(
                        (reading) => `${x(reading.at)} ${y(pointsOf(reading))}`,
                      )
                      .join('L')}`,
                )
                .join('')
              return (
                <g fill="none" key={player.id} strokeLinejoin="round">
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
          {names.map(({ player, tone, left, top, nameTop }) => (
            <span className={tone.text} key={player.id}>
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
                {names.some(
                  (one) =>
                    one.player !== player &&
                    one.player.displayName === player.displayName,
                )
                  ? (player.alias ?? player.displayName)
                  : player.displayName}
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
              {...near}
              left={x(near.reading.at)}
              top={y(pointsOf(near.reading))}
            />
          )}
        </div>
        <div className="relative h-5 font-semibold text-muted text-xs">
          {axis(from, to).map(({ at, part, label }, index, all) => (
            <span
              className={cn(
                'absolute whitespace-nowrap',
                index > 0 && index < all.length - 1 && '-translate-x-1/2',
                index > 0 &&
                  index < all.length - 1 &&
                  index !== Math.floor(all.length / 2) &&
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
          <legend className="mb-2 p-0 text-muted text-sm">
            {t.challenge.curveHint}
          </legend>
          {others.map((player) => (
            <button
              aria-pressed={player === lead}
              className="min-h-11 border border-line bg-transparent px-3 font-semibold text-muted text-sm hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ground lg:min-h-9"
              key={player.id}
              onClick={() => setPicked(player.id)}
              type="button"
            >
              {nameOf(player)}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  )
}

/** La courbe avant et après la coupure. */
const split = (curve: Reading[], at = Number.POSITIVE_INFINITY) =>
  [
    curve.filter((reading) => reading.at < at),
    curve.filter((reading) => reading.at >= at),
  ].filter((part) => part.length > 0)

/** Les noms en bout de courbe, écartés quand deux courbes finissent ensemble. */
function namesOf<T extends { player: Curved }>(
  shown: T[],
  x: (at: number) => number,
  y: (points: number) => number,
) {
  let last = Number.NEGATIVE_INFINITY
  return shown
    .flatMap((one) => {
      const end = one.player.curve.at(-1)
      return end ? [{ ...one, left: x(end.at), top: y(pointsOf(end)) }] : []
    })
    .sort((a, b) => a.top - b.top)
    .map((one) => {
      last = Math.max(one.top, last + NAME_GAP)
      return { ...one, nameTop: last }
    })
}

function Tooltip({
  player,
  reading,
  left,
  top,
}: {
  player: Curved
  reading: Reading
  left: number
  top: number
}) {
  const { t } = useLanguage()
  const { day } = useDates()
  const rankName = useRankName()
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
        {nameOf(player)}, {day(reading.at)}
      </span>
      <span className="font-semibold text-muted">
        {rankName(reading)}, {t.lp(reading.leaguePoints ?? 0)}
      </span>
    </div>
  )
}

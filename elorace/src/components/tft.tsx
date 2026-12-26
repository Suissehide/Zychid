import { ChampionImage } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Note } from '@zychid/ui/data'
import { Crown, Flag, Star, X } from 'lucide-react'
import type { ReactNode } from 'react'

import type { Row, TftGame } from '../api'
import { useLanguage } from '../i18n'
import { isTop4, PLACES, spread, type Used } from '../tft'
import { useTftSet } from '../tft-set'
import { signed } from './ranking'

const SHOWN_UNITS = 4

const toneOf = (place: number) =>
  place === 1 ? 'text-ink' : isTop4(place) ? 'text-win' : 'text-loss'
const iconOf = (place: number) =>
  place === 1 ? Crown : isTop4(place) ? Flag : X
/** Pleine dans le top 4, creuse en dessous : ça se lit sans la couleur. */
const fillOf = (place: number) =>
  place === 1
    ? 'bg-ink text-ground'
    : isTop4(place)
      ? 'bg-win text-ground'
      : 'border-loss text-loss'

export function PlaceTile({
  place,
  isSmall,
}: {
  place: number
  isSmall?: boolean
}) {
  const { t } = useLanguage()
  const isHollow = !isTop4(place)
  return (
    <span
      className={cn(
        'num flex shrink-0 flex-col items-center justify-center',
        isSmall ? 'size-[30px] text-[19px]' : 'size-14 text-[36px]',
        isHollow && (isSmall ? 'border-2' : 'border-3'),
        fillOf(place),
      )}
    >
      {place === 1 && <Crown aria-hidden size={isSmall ? 10 : 20} />}
      <span
        aria-hidden
        className={place === 1 ? 'leading-[0.85]' : 'leading-none'}
      >
        {place}
      </span>
      <span className="sr-only">{t.place(place)}</span>
    </span>
  )
}

export function TraitIcon({
  id,
  className = 'size-[34px]',
}: {
  id: string
  className?: string
}) {
  const { name, icon } = useTftSet().trait(id)
  return (
    <ChampionImage
      className={cn(
        'shrink-0 bg-raised [&_img]:object-contain [&_img]:p-[12%]',
        className,
      )}
      name={name}
      src={icon}
    />
  )
}

export const Traits = ({ ids }: { ids: string[] }) => {
  const { trait } = useTftSet()
  return (
    <span className="flex gap-1">
      {ids.map((id) => (
        <span key={id} title={trait(id).name}>
          <TraitIcon id={id} />
          <span className="sr-only">{trait(id).name}</span>
        </span>
      ))}
    </span>
  )
}

export const NamedTraits = ({ ids }: { ids: string[] }) => {
  const { trait } = useTftSet()
  return (
    <span className="flex flex-wrap gap-x-4 gap-y-2">
      {ids.map((id) => (
        <span className="flex items-center gap-2 font-bold" key={id}>
          <TraitIcon className="size-7" id={id} />
          {trait(id).name}
        </span>
      ))}
    </span>
  )
}

/** Une unité, ses étoiles sur une bande claire. */
export function UnitTile({
  id,
  stars,
  size,
}: {
  id: string
  stars: number
  size: number
}) {
  const { t } = useLanguage()
  const { name, icon } = useTftSet().unit(id)
  const label = t.tft.unit(name, stars)
  return (
    <span
      aria-label={label}
      className="flex shrink-0 flex-col"
      role="img"
      style={{ width: size }}
      title={label}
    >
      <ChampionImage name={name} src={icon} style={{ height: size }} />
      <span
        className="flex items-center justify-center bg-ink text-ground"
        style={{ height: Math.round(size * 0.36) }}
      >
        {[1, 2, 3, 4].slice(0, stars).map((star) => (
          <Star
            aria-hidden
            fill="currentColor"
            key={star}
            size={Math.round(size * 0.28)}
          />
        ))}
      </span>
    </span>
  )
}

export function TftGameRow({
  game,
  who,
  team,
}: {
  game: TftGame
  who?: string
  /** L'équipe du joueur. */
  team?: ReactNode
}) {
  const { t, ago } = useLanguage()
  const { trait } = useTftSet()
  const { placement } = game
  const [main] = game.traits
  const units = game.units
    .map((unit, index) => ({ ...unit, key: `${unit.id}${index}` }))
    .slice(0, SHOWN_UNITS)
    .sort((a, b) => b.stars - a.stars)
  const title =
    placement === 1
      ? t.tft.first
      : isTop4(placement)
        ? t.tft.top4
        : t.tft.bottom
  return (
    <li className="flex items-start gap-3.5 border-line border-t-2 py-3">
      <PlaceTile place={placement} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex items-center justify-between gap-2">
          <Note
            className={`font-bold text-nav ${toneOf(placement)}`}
            icon={iconOf(placement)}
            size={18}
          >
            {title}
          </Note>
          <span className="whitespace-nowrap text-muted text-xs">
            {ago(new Date(game.endedAt).toISOString())}
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-bold text-nav">
          {who}
          {main && (
            <span className="inline-flex items-center gap-2 text-sm">
              <TraitIcon className="size-6" id={main.id} />
              {trait(main.id).name}
              <span className="num text-[20px] text-muted leading-6">
                {main.units}
              </span>
            </span>
          )}
        </span>
        {team}
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="flex gap-1">
            {units.map(({ key, id, stars }) => (
              <UnitTile id={id} key={key} size={36} stars={stars} />
            ))}
          </span>
          <span className="flex flex-col">
            <span className="text-muted text-xs">
              {t.tft.level(game.level, Math.round(game.duration / 60))}
            </span>
            {game.lp !== null && (
              <span
                className={cn(
                  'font-bold text-sm',
                  game.lp < 0 ? 'text-loss' : 'text-win',
                )}
              >
                {signed(game.lp)} LP
              </span>
            )}
          </span>
        </span>
      </div>
    </li>
  )
}

/** Combien de fois chaque place, le top 4 à gauche du trait. */
export function Spread({ games }: { games: TftGame[] }) {
  const { t } = useLanguage()
  const counts = spread(games)
  const most = Math.max(1, ...counts)
  const top = games.filter(({ win }) => win).length
  return (
    <div className="flex flex-col gap-2">
      <ol className="m-0 grid list-none grid-cols-8 gap-1.5 p-0">
        {PLACES.map((place, index) => {
          const count = counts[index] ?? 0
          return (
            <li
              aria-label={t.tft.times(place, count)}
              className={cn(
                'flex flex-col items-stretch gap-1.5',
                place === 5 &&
                  'relative before:absolute before:inset-y-0 before:-left-[4px] before:border-muted before:border-l-2 before:border-dashed',
              )}
              key={place}
            >
              <span
                aria-hidden
                className="flex h-[150px] flex-col justify-end gap-1 text-center"
              >
                <span className="num text-[22px] leading-6">{count}</span>
                <span
                  className={cn(!isTop4(place) && 'border-3', fillOf(place))}
                  style={{
                    height: `${(count / most) * 78}%`,
                    // Une place jamais faite ne laisse pas de cadre.
                    ...(count === 0 && { borderWidth: 0 }),
                  }}
                />
              </span>
              <span
                aria-hidden
                className={`text-center font-bold text-xs ${toneOf(place)}`}
              >
                {t.place(place)}
              </span>
            </li>
          )
        })}
      </ol>
      <span className="flex justify-between gap-3">
        <Note className="font-bold text-win" icon={Flag}>
          {t.tft.tops(top)}
        </Note>
        <Note className="font-bold text-loss" icon={X}>
          {t.tft.bottoms(games.length - top)}
        </Note>
      </span>
    </div>
  )
}

/** Des traits ou des unités, avec leur place moyenne. */
export function UsedList({
  items,
  kind,
  note,
}: {
  items: Used[]
  kind: 'trait' | 'unit'
  note: string
}) {
  const { t, decimal } = useLanguage()
  const set = useTftSet()
  return (
    <>
      <ul className="m-0 list-none p-0">
        {items.map(({ id, games, average }) => {
          const { name, icon } = set[kind](id)
          return (
            <li
              className="flex items-center gap-3.5 border-line border-t-2 py-2.5"
              key={id}
            >
              {kind === 'trait' ? (
                <TraitIcon className="size-11" id={id} />
              ) : (
                <ChampionImage
                  className="size-11 shrink-0"
                  name={name}
                  src={icon}
                />
              )}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-bold text-nav">{name}</span>
                <span className="font-semibold text-muted text-xs">
                  {t.games(games)}
                </span>
              </span>
              <span className="num text-[28px] leading-[30px]">
                {decimal(average)}
              </span>
            </li>
          )
        })}
      </ul>
      <span className="font-semibold text-muted text-xs">{note}</span>
    </>
  )
}

/** Sous le duel : l'unité la plus posée de chacun. */
export function MainUnits({ left, right }: { left: Row; right: Row }) {
  const { t } = useLanguage()
  const { unit } = useTftSet()
  const half = (row: Row): ReactNode =>
    row.unit && (
      <span className="flex min-w-0 items-center gap-3">
        <UnitTile id={row.unit.id} size={44} stars={row.unit.stars} />
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-semibold text-muted text-sm">
            {row.displayName}, {t.games(row.unit.games)}
          </span>
          <span className="truncate font-bold">{unit(row.unit.id).name}</span>
        </span>
      </span>
    )
  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-2 gap-3 px-5 pt-4 lg:flex lg:justify-between lg:px-14">
      {half(left)}
      {half(right)}
    </div>
  )
}

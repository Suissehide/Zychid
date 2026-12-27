import { cn } from '@zychid/ui/cn'
import { Avatar } from '@zychid/ui/data'

import type { Emblem, Row, TeamBase } from '../api'
import { useLanguage } from '../i18n'
import { signed } from './ranking'

const SHAPES: Record<Emblem, string> = {
  hourglass: 'M4 3h16l-6 9 6 9H4l6-9z',
  checker:
    'M2 2h6.7v6.7H2zM15.3 2H22v6.7h-6.7zM8.7 8.7h6.6v6.6H8.7zM2 15.3h6.7V22H2zM15.3 15.3H22V22h-6.7z',
  bolt: 'M14.5 1 4 14h6.500L8.500 23 20 9h-7z',
  ring: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10z',
  cross:
    'M2.500 6 6 2.500l6 6 6-6L21.500 6l-6 6 6 6-3.500 3.500-6-6-6 6L2.500 18l6-6z',
  waves:
    'M1 10V5.500L6.500 1 12 5.500 17.500 1 23 5.500V10l-5.500-4.500L12 10 6.500 5.500zM1 22v-4.500L6.500 13l5.500 4.500 5.500-4.500 5.500 4.500V22l-5.500-4.500L12 22l-5.500-4.500z',
  star: 'M12 .5l3 8.500 8.500 3-8.500 3-3 8.500L9 15 .5 12 9 9z',
  sunset: 'M2 12.500a10 10 0 0 1 20 0zM2 15h20v3H2zM6 20h12v2.500H6z',
}

const TONES = {
  plain: 'bg-raised text-ink',
  /** La jaune, c'est toujours mon équipe. */
  mine: 'bg-primary text-ground',
  /** Mon équipe, posée sur un aplat jaune. */
  flat: 'bg-ground text-primary',
}
export type EmblemTone = keyof typeof TONES

/** L'emblème d'une équipe : une forme pleine dans un carré. */
export const EmblemTile = ({
  emblem,
  size = 44,
  tone = 'plain',
  className,
}: {
  emblem: Emblem
  size?: number
  tone?: EmblemTone
  className?: string
}) => (
  <span
    aria-hidden
    className={cn(
      'inline-grid shrink-0 place-items-center',
      TONES[tone],
      className,
    )}
    style={{ width: size, height: size }}
  >
    <svg
      aria-hidden="true"
      className="size-[62%]"
      fill="currentColor"
      fillRule="evenodd"
      viewBox="0 0 24 24"
    >
      <path d={SHAPES[emblem]} />
    </svg>
  </span>
)

export const MineTag = ({ isFlat }: { isFlat?: boolean }) => {
  const { t } = useLanguage()
  return (
    <span
      className={cn(
        'shrink-0 whitespace-nowrap px-2 font-bold font-sans text-xs leading-[22px]',
        isFlat ? 'bg-ground text-primary' : 'bg-primary text-ground',
      )}
    >
      {t.teams.mine}
    </span>
  )
}

/** L'emblème et le nom, en petit. */
export const TeamLabel = ({
  team: { emblem, name },
  isMine,
  isFlat,
  isTight,
}: {
  team: TeamBase
  isMine: boolean
  isFlat?: boolean
  /** Sans la place d'écrire le nom : il reste lu à voix haute. */
  isTight?: boolean
}) => (
  <span
    className={cn(
      'flex min-w-0 items-center gap-1.5 font-bold text-xs',
      isTight && 'shrink-0',
      isMine && !isFlat && 'text-primary',
    )}
  >
    <EmblemTile
      emblem={emblem}
      size={24}
      tone={isFlat ? 'flat' : isMine ? 'mine' : 'plain'}
    />
    <span className={isTight ? 'sr-only' : 'truncate'}>{name}</span>
  </span>
)

/** Deux vues au choix, en deux moitiés. */
export function Toggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: [T, string][]
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="m-0 flex shrink-0 gap-0.5 border-0 p-0">
      <legend className="sr-only">{label}</legend>
      {options.map(([key, text]) => (
        <button
          aria-pressed={key === value}
          className="min-h-12 flex-1 whitespace-nowrap border-0 bg-surface px-5 font-bold text-ink text-nav hover:bg-raised aria-pressed:bg-ink aria-pressed:text-ground"
          key={key}
          onClick={() => onChange(key)}
          type="button"
        >
          {text}
        </button>
      ))}
    </fieldset>
  )
}

const FILLS = {
  plain: ['bg-ink', 'bg-[#9a8cbd]', 'bg-[#6d5e96]'],
  flat: ['bg-ground', 'bg-[#5f5c1c]', 'bg-[#8d8a2a]'],
}

/** L'étendue commune aux barres : elles se comparent d'une équipe à l'autre. */
export function spanOf(squads: { members: Pick<Row, 'gain'>[] }[]) {
  const side = (members: Pick<Row, 'gain'>[], sign: 1 | -1) =>
    members.reduce(
      (total, { gain }) => total + Math.max(0, sign * (gain ?? 0)),
      0,
    )
  const most = (sign: 1 | -1) =>
    Math.max(0, ...squads.map(({ members }) => side(members, sign)))
  return { taken: most(1), lost: most(-1) }
}

/** Ce que chaque joueur apporte : les pertes à gauche de l'axe, les gains à droite. */
export function Shares({
  members,
  span,
  isFlat,
}: {
  members: Row[]
  span: { taken: number; lost: number }
  isFlat?: boolean
}) {
  const { t } = useLanguage()
  const fills = FILLS[isFlat ? 'flat' : 'plain']
  const fillOf = (index: number) => fills[index % fills.length] ?? ''
  const all = Math.max(1, span.taken + span.lost)
  const width = (gain: number) => ({
    width: `${(Math.abs(gain) / all) * 100}%`,
  })
  const empty = isFlat ? 'border-ground' : 'border-muted'
  return (
    <span className="flex min-w-0 flex-col gap-1.5">
      <span aria-hidden className="flex h-6 items-center gap-0.5">
        <span
          className="flex shrink-0 justify-end gap-0.5"
          style={width(span.lost)}
        >
          {members.map(
            ({ id, gain }) =>
              gain !== null &&
              gain < 0 && (
                <span
                  className="h-4 border-3 border-loss"
                  key={id}
                  style={{ width: `${(-gain / span.lost) * 100}%` }}
                />
              ),
          )}
        </span>
        <span
          className={cn(
            'h-6 w-0.5 shrink-0',
            isFlat ? 'bg-ground' : 'bg-muted',
          )}
        />
        {members.map(
          ({ id, gain }, index) =>
            gain !== null &&
            gain > 0 && (
              <span
                className={cn('h-4 min-w-0', fillOf(index))}
                key={id}
                style={width(gain)}
              />
            ),
        )}
      </span>
      <span className="flex flex-wrap gap-x-4 gap-y-0.5 font-semibold text-sm">
        {members.map(({ id, displayName, gain }, index) => (
          <span className="flex items-center gap-1.5" key={id}>
            <span
              aria-hidden
              className={cn(
                'size-2.5 shrink-0',
                gain === null
                  ? `border-2 ${empty}`
                  : gain < 0
                    ? 'border-2 border-loss'
                    : fillOf(index),
              )}
            />
            {displayName}
            <span className="num text-[18px] leading-5">
              {gain === null ? t.teams.noRank : signed(gain)}
            </span>
          </span>
        ))}
      </span>
    </span>
  )
}

/** Un joueur parti : son initiale en pointillés. */
export const GoneFace = ({ name }: { name: string }) => (
  <span className="shrink-0 border-2 border-muted border-dashed text-muted">
    <Avatar name={name} size={40} />
  </span>
)

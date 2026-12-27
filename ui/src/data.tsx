import {
  Calendar,
  CircleCheck,
  CircleStop,
  Globe,
  Lock,
  type LucideIcon,
  Timer,
} from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from './cn'

export function Avatar({
  name,
  url,
  size = 44,
}: {
  name: string
  url?: string | null
  size?: number
}) {
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center overflow-hidden bg-raised text-ink"
      style={{ width: size, height: size }}
    >
      {url ? (
        <img
          alt=""
          className="size-full object-cover"
          referrerPolicy="no-referrer"
          src={url}
        />
      ) : (
        <span
          className="display leading-none"
          style={{ fontSize: Math.round(size * 0.62) }}
        >
          {[...name][0]}
        </span>
      )}
    </span>
  )
}

/** Ce qui attend une réponse : le chiffre se voit, la phrase se lit. */
export const Badge = ({ count, label }: { count: number; label: string }) => (
  <span className="num grid h-[22px] min-w-[22px] place-items-center bg-ink px-1 text-[18px] text-ground leading-none">
    <span aria-hidden>{count}</span>
    <span className="sr-only">{label}</span>
  </span>
)

const TAGS = {
  upcoming: { icon: Calendar, className: 'border border-muted text-ink' },
  active: { icon: Timer, className: 'bg-ink text-ground' },
  done: { icon: CircleStop, className: 'bg-raised text-ink' },
  private: { icon: Lock, className: 'border border-muted text-ink' },
  public: { icon: Globe, className: 'border border-muted text-ink' },
}

export function Tag({
  kind,
  children,
}: {
  kind: keyof typeof TAGS
  children: ReactNode
}) {
  const { icon: Icon, className } = TAGS[kind]
  return (
    <span
      className={cn(
        'inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap px-2.5 font-bold text-xs',
        className,
      )}
    >
      <Icon aria-hidden size={14} />
      {children}
    </span>
  )
}

/** Icône et mot : la couleur ne porte jamais seule l'information. */
export function Note({
  icon: Icon,
  size = 16,
  className,
  children,
}: {
  icon: LucideIcon
  size?: number
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-semibold text-sm',
        className,
      )}
    >
      <Icon aria-hidden size={size} />
      <span>{children}</span>
    </span>
  )
}

export const Verified = ({ children }: { children: ReactNode }) => (
  <Note className="text-ok text-xs" icon={CircleCheck} size={15}>
    {children}
  </Note>
)

const FIGURES = {
  sm: 'text-[28px] leading-[31px]',
  md: 'text-[34px] leading-[37px]',
  page: 'text-[34px] leading-[37px] lg:text-[44px] lg:leading-[48px]',
  lg: 'text-[34px] leading-[37px] lg:text-[60px] lg:leading-[66px]',
}

export function KeyFigure({
  value,
  label,
  size = 'md',
}: {
  value: ReactNode
  label: string
  size?: keyof typeof FIGURES
}) {
  return (
    <span className="flex flex-col">
      <span className={cn('num', FIGURES[size])}>{value}</span>
      <span className="font-semibold text-sm">{label}</span>
    </span>
  )
}

export function Gauge({
  label,
  text,
  value,
  max,
  danger,
  flat,
  suspended,
  compact,
}: {
  label: string
  /** Lu par les lecteurs d'écran, par exemple « Loyauté 2 sur 10 ». */
  text: string
  value: number
  max: number
  danger?: boolean
  /** Posée sur un aplat de couleur. */
  flat?: boolean
  suspended?: boolean
  compact?: boolean
}) {
  const full = flat ? 'bg-ground' : danger ? 'bg-alert' : 'bg-ink'
  const empty = flat ? 'bg-ground/30' : 'bg-line'
  return (
    <div
      aria-label={text}
      className={cn('flex items-center', compact ? 'gap-1.5' : 'gap-2.5')}
      role="img"
    >
      {!compact && (
        <span className="w-[54px] shrink-0 font-semibold text-xs">{label}</span>
      )}
      <span
        className={cn('flex min-w-0 flex-1', compact ? 'gap-0.5' : 'gap-[3px]')}
      >
        {Array.from({ length: max }, (_, index) => index).map((index) => (
          <span
            className={cn(
              'flex-1',
              flat ? 'h-[18px]' : compact ? 'h-1.5' : 'h-2.5',
              !suspended && index < value ? full : empty,
            )}
            key={index}
          />
        ))}
      </span>
      <span
        className={cn(
          'num text-right',
          compact
            ? 'w-[18px] text-[20px] leading-[22px]'
            : 'min-w-[22px] text-[24px] leading-[26px]',
          danger && !flat && 'text-alert',
        )}
      >
        {suspended ? '–' : value}
      </span>
    </div>
  )
}

/** Emblèmes officiels, tirés du portail Riot (ranked-emblems-latest.zip) et recadrés. */
const EMBLEMS = import.meta.glob<string>('./ranks/*.webp', {
  eager: true,
  import: 'default',
})

export function RankCrest({
  tier,
  size = 40,
}: {
  tier: string | null
  size?: number
}) {
  const emblem = tier && EMBLEMS[`./ranks/${tier.toLowerCase()}.webp`]
  return emblem ? (
    <img alt="" className="shrink-0" height={size} src={emblem} width={size} />
  ) : (
    <svg
      aria-hidden="true"
      className="shrink-0 opacity-70"
      fill="none"
      height={size}
      stroke="currentColor"
      viewBox="-8 -8 64 64"
      width={size}
    >
      <path
        d="M24 5 39 9 38 32 24 43 10 32 9 9z"
        strokeDasharray="5 4"
        strokeWidth="2.5"
      />
      <path d="M18 24h12" strokeWidth="3" />
    </svg>
  )
}

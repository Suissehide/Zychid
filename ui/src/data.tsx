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

const CRESTS: Record<string, [string, string, string, string]> = {
  IRON: [
    'M24 7 9 7 9 31 24 42z',
    '#B7B2C2',
    'M24 7 39 7 39 31 24 42z',
    '#837E90',
  ],
  BRONZE: [
    'M24 5 13 5 6 12 10 33 24 44z',
    '#E8B08A',
    'M24 5 35 5 42 12 38 33 24 44z',
    '#B4764D',
  ],
  SILVER: [
    'M24 3 18 9 5 8 8 31 24 45z',
    '#E4E9EE',
    'M24 3 30 9 43 8 40 31 24 45z',
    '#98A3AE',
  ],
  GOLD: [
    'M24 1 18 9 11 3 5 12 9 32 24 46z',
    '#FFDE94',
    'M24 1 30 9 37 3 43 12 39 32 24 46z',
    '#C9973F',
  ],
  PLATINUM: [
    'M24 1 16 10 2 13 8 22 7 33 24 47z',
    '#A5EFE6',
    'M24 1 32 10 46 13 40 22 41 33 24 47z',
    '#45ABA1',
  ],
  EMERALD: [
    'M24 1 15 8 6 8 6 17 1 24 6 31 10 38 24 47z',
    '#8BEFB4',
    'M24 1 33 8 42 8 42 17 47 24 42 31 38 38 24 47z',
    '#2FA765',
  ],
  DIAMOND: [
    'M24 0 17 11 1 6 6 20 2 30 13 36 24 48z',
    '#D3DCFF',
    'M24 0 31 11 47 6 42 20 46 30 35 36 24 48z',
    '#7F95F0',
  ],
  MASTER: [
    'M24 2 18 13 1 1 5 17 1 25 8 29 8 37 24 47z',
    '#E6C6FF',
    'M24 2 30 13 47 1 43 17 47 25 40 29 40 37 24 47z',
    '#A866E8',
  ],
  GRANDMASTER: [
    'M24 0 19 11 9 0 8 11 0 9 4 22 1 33 10 33 12 41 24 48z',
    '#FFBDB2',
    'M24 0 29 11 39 0 40 11 48 9 44 22 47 33 38 33 36 41 24 48z',
    '#E05E4C',
  ],
  CHALLENGER: [
    'M24 0 20 9 13 0 11 9 1 4 4 15 0 22 5 27 3 37 13 36 17 44 24 48z',
    '#FFFFFF',
    'M24 0 28 9 35 0 37 9 47 4 44 15 48 22 43 27 45 37 35 36 31 44 24 48z',
    '#B9B2DB',
  ],
}

const CHEVRONS: Record<string, number[]> = {
  I: [22.2],
  II: [19.5, 24.9],
  III: [16.8, 22.2, 27.6],
  IV: [15.1, 19.8, 24.5, 29.2],
}
const APEX = new Set(['MASTER', 'GRANDMASTER', 'CHALLENGER'])

export function RankCrest({
  tier,
  division,
  size = 28,
}: {
  tier: string | null
  division: string | null
  size?: number
}) {
  const crest = tier ? CRESTS[tier] : undefined
  return (
    <svg aria-hidden="true" height={size} viewBox="0 0 48 48" width={size}>
      {crest ? (
        <>
          <path d={crest[0]} fill={crest[1]} />
          <path d={crest[2]} fill={crest[3]} />
          <path d="M24 11 35 15 33 31 24 38 15 31 13 15z" fill="#14111F" />
          {APEX.has(tier ?? '') ? (
            <>
              <path d="M24 16 30 24 24 33 18 24z" fill={crest[1]} />
              <path d="M24 16 30 24 24 33z" fill={crest[3]} />
            </>
          ) : (
            CHEVRONS[division ?? '']?.map((y) => (
              <path
                d={`M18.5 ${y}l5.5 3.4 5.5-3.4`}
                fill="none"
                key={y}
                stroke={crest[1]}
                strokeWidth="2.8"
              />
            ))
          )}
        </>
      ) : (
        <>
          <path
            d="M24 5 39 9 38 32 24 43 10 32 9 9z"
            fill="none"
            stroke="#B3AACB"
            strokeDasharray="5 4"
            strokeWidth="2.5"
          />
          <path d="M18 24h12" stroke="#B3AACB" strokeWidth="3" />
        </>
      )}
    </svg>
  )
}

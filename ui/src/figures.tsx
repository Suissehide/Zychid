import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export const StatSection = ({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) => (
  <section className="flex min-w-0 flex-col gap-3.5">
    <h2 className="display m-0 text-[32px] leading-8 lg:text-[42px] lg:leading-[42px]">
      {title}
    </h2>
    {children}
  </section>
)

export const TILES = 'grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-4'

export const Tile = ({
  icon: Icon,
  label,
  value,
  text,
  className = '',
}: {
  icon: LucideIcon
  label: string
  value: ReactNode
  text?: string
  className?: string
}) => (
  <div className="flex min-w-0 flex-col gap-1 bg-surface p-3.5 lg:p-5">
    <span className="flex items-center justify-between gap-2 font-bold text-muted text-sm">
      {label}
      <Icon aria-hidden className="shrink-0 text-ink" size={20} />
    </span>
    <span
      className={`num whitespace-nowrap text-[44px] leading-[48px] lg:text-[64px] lg:leading-[70px] ${className}`}
    >
      {value}
    </span>
    {text && <span className="font-medium text-muted text-sm">{text}</span>}
  </div>
)

export const Bar = ({
  part,
  className,
}: {
  part: number
  className: string
}) => (
  <span className="block h-3 min-w-0 flex-1 bg-line">
    <span
      className={`block h-full ${className}`}
      style={{ width: `${part * 100}%` }}
    />
  </span>
)

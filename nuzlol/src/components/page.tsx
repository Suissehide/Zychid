import { cn } from '@zychid/ui/cn'
import type { ReactNode } from 'react'

export const Page = ({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) => (
  <div
    className={cn(
      'flex w-full max-w-[1440px] flex-col gap-7 self-center px-5 pt-2 pb-11 lg:gap-9 lg:px-14 lg:pb-16',
      className,
    )}
  >
    {children}
  </div>
)

import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircle } from 'lucide-react'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from './cn'

export const buttonClass = cva(
  'display inline-flex items-center justify-center gap-2.5 whitespace-nowrap border-0 leading-none tracking-[0.02em] no-underline max-[359px]:whitespace-normal max-[359px]:px-3 transition-colors disabled:border disabled:border-muted disabled:border-dashed disabled:bg-surface disabled:text-muted',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-ground hover:bg-primary-hover',
        secondary: 'bg-raised text-ink hover:bg-line',
        ghost: 'bg-transparent text-ink hover:bg-surface',
        danger: 'bg-alert text-ground hover:bg-alert-hover',
        outline:
          'border border-muted border-solid bg-transparent text-ink hover:bg-surface',
        twitch: 'bg-twitch text-on-twitch hover:bg-twitch-hover',
        dark: 'bg-ground text-ink hover:bg-raised',
        darkOutline:
          'border-2 border-ground border-solid bg-transparent text-ground hover:bg-ground hover:text-ink',
      },
      size: {
        md: 'min-h-[50px] px-6 text-[24px] [&_.lucide]:size-5',
        sm: 'min-h-11 px-4 text-[20px] [&_.lucide]:size-[18px]',
      },
      block: { true: 'w-full' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonClass> & {
    asChild?: boolean
    /** Texte affiché pendant l'envoi : remplace le contenu et bloque le bouton. */
    pending?: string | false
  }

export function Button({
  variant,
  size,
  block,
  asChild,
  pending,
  className,
  children,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot.Root : 'button'
  return (
    <Component
      className={cn(buttonClass({ variant, size, block }), className)}
      {...(asChild ? {} : { type: 'button' })}
      {...props}
      {...(pending
        ? {
            'aria-disabled': true,
            onClick: (event: { preventDefault: () => void }) =>
              event.preventDefault(),
          }
        : {})}
    >
      {pending ? (
        <>
          <LoaderCircle aria-hidden className="animate-spin" />
          {pending}
        </>
      ) : (
        children
      )}
    </Component>
  )
}

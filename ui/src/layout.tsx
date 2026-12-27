import { Menu, X } from 'lucide-react'
import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react'

import { cn } from './cn'

export const navLink =
  'inline-flex min-h-11 items-center gap-2 border-b-3 border-transparent font-semibold text-muted text-nav no-underline hover:text-ink aria-[current=page]:border-primary aria-[current=page]:text-ink'

export const menuLink =
  'display flex min-h-[60px] items-center gap-3 border-line border-t-2 text-[36px] text-ink leading-9 no-underline aria-[current=page]:text-primary'

/** Onglet : un lien, pour que chaque vue ait son adresse. */
export const tabLink = (isCurrent: boolean) =>
  cn(
    'relative flex min-h-12 items-center gap-2 whitespace-nowrap px-0.5 pb-1 font-bold text-nav no-underline',
    isCurrent
      ? 'text-ink after:absolute after:bottom-0 after:left-0 after:h-1 after:w-full after:bg-primary'
      : 'text-muted hover:text-ink',
  )

export function SiteHeader({
  logo,
  nav,
  aside,
  mobileAside,
  menu,
  path,
  labels,
}: {
  logo: ReactNode
  nav: ReactNode
  aside: ReactNode
  mobileAside?: ReactNode
  menu: ReactNode
  /** Adresse courante : en changer ferme le menu. */
  path: string
  labels: { nav: string; open: string; close: string }
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (path) {
      dialog.current?.close()
    }
  }, [path])
  const iconButton =
    '-mr-2.5 grid size-11 place-items-center border-0 bg-transparent text-ink'
  return (
    <header className="flex h-[60px] shrink-0 items-center gap-10 px-5 lg:h-[76px] lg:px-14">
      {logo}
      <nav
        aria-label={labels.nav}
        className="hidden items-center gap-[30px] lg:flex"
      >
        {nav}
      </nav>
      <div className="ml-auto hidden lg:block">{aside}</div>
      <div className="ml-auto flex items-center gap-2 lg:hidden">
        {mobileAside}
        <button
          aria-label={labels.open}
          className={iconButton}
          onClick={() => dialog.current?.showModal()}
          type="button"
        >
          <Menu aria-hidden size={24} />
        </button>
      </div>
      <dialog
        aria-label={labels.nav}
        className="drawer m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-ground p-0 text-ink backdrop:bg-ground/80"
        ref={dialog}
      >
        <div className="flex h-[60px] items-center justify-between px-5">
          {logo}
          <button
            aria-label={labels.close}
            className={iconButton}
            onClick={() => dialog.current?.close()}
            type="button"
          >
            <X aria-hidden size={24} />
          </button>
        </div>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: seuls ses liens réagissent. */}
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: Entrée sur un lien produit aussi un clic. */}
        <div
          onClick={(event) => {
            if ((event.target as Element).closest('a')) {
              dialog.current?.close()
            }
          }}
        >
          {menu}
        </div>
      </dialog>
    </header>
  )
}

export function PageTitle({
  children,
  size = 'md',
  className,
}: {
  children: ReactNode
  size?: 'md' | 'lg'
  className?: string
}) {
  // Sur téléphone, un mot long rapetisse au lieu d'être coupé n'importe où.
  const words = typeof children === 'string' ? children.split(/\s+/) : []
  const longest = Math.max(1, ...words.map(({ length }) => length))
  return (
    <h1
      className={cn(
        'display wrap-anywhere m-0 max-lg:leading-[0.96]',
        size === 'md'
          ? 'text-[min(60px,calc((100vw-40px)*2.2/var(--longest)))] lg:text-[92px] lg:leading-[88px]'
          : 'text-[min(72px,calc((100vw-40px)*2.2/var(--longest)))] lg:text-[124px] lg:leading-[114px]',
        className,
      )}
      style={{ '--longest': longest } as CSSProperties}
    >
      {children}
    </h1>
  )
}

export const SectionTitle = ({
  children,
  size = 'md',
  aside,
}: {
  children: ReactNode
  size?: 'md' | 'lg'
  aside?: ReactNode
}) => (
  <div className="flex items-center justify-between gap-3">
    <h2
      className={cn(
        'display m-0',
        size === 'md' ? 'text-[32px] leading-8' : 'text-[42px] leading-[42px]',
      )}
    >
      {children}
    </h2>
    {aside}
  </div>
)

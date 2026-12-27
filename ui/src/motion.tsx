import {
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { cn } from './cn'

/** Courbe et durée des déplacements animés ici ; les autres sont dans theme.css. */
const GLIDE = { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }

/** Le joueur a demandé moins de mouvement à son appareil. */
export const isCalm = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches

/** Attend la fin de l'animation de sortie. Rend de quoi annuler. */
export function afterExit(element: HTMLElement, done: () => void) {
  let isCancelled = false
  Promise.allSettled(
    element.getAnimations().map(({ finished }) => finished),
  ).then(() => {
    if (!isCancelled) {
      done()
    }
  })
  return () => {
    isCancelled = true
  }
}

/**
 * Garde un élément dans la page le temps de sa sortie.
 * À appeler après l'effet qui le ferme, pour que sa sortie ait commencé.
 */
export function useExit(ref: RefObject<HTMLElement | null>, isOpen: boolean) {
  const [isShown, setIsShown] = useState(isOpen)
  if (isOpen && !isShown) {
    setIsShown(true)
  }
  useEffect(() => {
    if (!isOpen && ref.current) {
      return afterExit(ref.current, () => setIsShown(false))
    }
  }, [isOpen, ref])
  return isOpen || isShown
}

/** Un bloc qui se déplie sous son bouton, puis se replie. */
export function Unfold({
  open,
  className,
  children,
}: {
  open: boolean
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const isShown = useExit(ref, open)
  return (
    isShown && (
      <div
        className={cn('unfold', className)}
        data-open={open || undefined}
        inert={!open}
        ref={ref}
      >
        {/* La marge laisse voir les contours de sélection malgré la coupe. */}
        <div className="-m-1.5 min-h-0 min-w-0 overflow-hidden p-1.5">
          {children}
        </div>
      </div>
    )
  )
}

/** Un classement dont l'ordre change : chaque ligne glisse vers sa nouvelle place. */
export function useReorder<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const last = useRef<HTMLElement[]>([])
  // À chaque rendu : l'ordre ne se lit que dans la page.
  useLayoutEffect(() => {
    const rows = [...(ref.current?.children ?? [])] as HTMLElement[]
    const old = last.current.filter((row) => rows.includes(row))
    last.current = rows
    const kept = rows.filter((row) => old.includes(row))
    if (isCalm() || kept.every((row, index) => row === old[index])) {
      return
    }
    // L'ancienne place se déduit des hauteurs d'aujourd'hui : une ligne dépliée
    // ou une police arrivée entre-temps ne fausse rien.
    let top = kept[0]?.offsetTop ?? 0
    for (const row of old) {
      const by = top - row.offsetTop
      top += row.offsetHeight
      if (by) {
        // Qui monte passe devant, sur un fond plein pour rester lisible.
        const isSeeThrough =
          getComputedStyle(row).backgroundColor === 'rgba(0, 0, 0, 0)'
        const still = {
          position: 'relative',
          zIndex: by > 0 ? 2 : 1,
          ...(by > 0 &&
            isSeeThrough && { backgroundColor: 'var(--color-ground)' }),
        }
        row.animate(
          [
            { ...still, transform: `translateY(${by}px)` },
            { ...still, transform: 'none' },
          ],
          { ...GLIDE, duration: 600 },
        )
      }
    }
  })
  return ref
}

/** Des onglets : le trait jaune glisse de l'ancien au nouveau. */
export function TabList({
  label,
  current,
  className,
  children,
}: {
  label: string
  /** Position de l'onglet ouvert. */
  current: number
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const last = useRef(current)
  useLayoutEffect(() => {
    const tabs = ref.current?.children
    const from = tabs?.[last.current] as HTMLElement | undefined
    const to = tabs?.[current] as HTMLElement | undefined
    last.current = current
    if (from && to && from !== to && !isCalm()) {
      to.animate(
        [
          {
            translate: `${from.offsetLeft - to.offsetLeft}px`,
            width: `${from.offsetWidth}px`,
          },
          { translate: '0px', width: `${to.offsetWidth}px` },
        ],
        { ...GLIDE, duration: 320, pseudoElement: '::after' },
      )
    }
  }, [current])
  return (
    <nav
      aria-label={label}
      className={cn('flex border-line border-b-2', className)}
      ref={ref}
    >
      {children}
    </nav>
  )
}

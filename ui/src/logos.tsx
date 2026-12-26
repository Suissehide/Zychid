import { cn } from './cn'

/** La taille du texte donne celle du dessin. */
const box = 'display inline-flex items-center text-[31px] leading-[0.87]'

/** Tête de mort pleine sur 36 × 48, à remplir en « evenodd ». Aussi dans public/icon.svg. */
export const SKULL =
  'M18 1C8 1 1 8 1 18.5c0 4.6 1 7.7 2.4 10.3L2.6 34l5.6 3.6.6 7.2 3.2 2.7h12l3.2-2.7.6-7.2 5.6-3.6-.8-5.2C34 26.2 35 23.1 35 18.5 35 8 28 1 18 1zM5.8 19.8l9.9 3.7-.7 5.3-4.5 2.9-4.3-2.5zM30.2 19.8l-9.9 3.7.7 5.3 4.5 2.9 4.3-2.5zM17.3 28.8l-3.1 6.2 3.1-.9zM18.7 28.8l3.1 6.2-3.1-.9zM12.6 39.5h1.5v8h-1.5zM17.25 39.5h1.5v8h-1.5zM21.9 39.5h1.5v8h-1.5zM24.5 2.3l-3.1 4.8 3.3 2.3-2.4 5.6 4.8-6.3-3.2-2.2 2.3-3.3z'

export const Skull = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    className={className}
    preserveAspectRatio="none"
    viewBox="0 0 36 48"
  >
    <path d={SKULL} fill="#F2EE3C" fillRule="evenodd" />
  </svg>
)

export const NuzlolLogo = ({ className }: { className?: string }) => (
  <span className={cn(box, className)}>
    <span className="sr-only">Nuzlol</span>
    <span aria-hidden>NUZL</span>
    <Skull className="mx-px h-[0.8em] w-[0.58em]" />
    <span aria-hidden>L</span>
  </span>
)

export const EloraceLogo = ({ className }: { className?: string }) => (
  <span className={cn(box, className)}>
    <span className="sr-only">Elorace</span>
    <span aria-hidden>EL</span>
    <svg
      aria-hidden="true"
      className="mx-px h-[0.8em] w-[0.58em]"
      preserveAspectRatio="none"
      viewBox="0 0 36 48"
    >
      <path className="fill-primary" d="M4 0h28l4 4v40l-4 4H4l-4-4V4z" />
      <path
        className="stroke-ground"
        d="M9 21l9-8 9 8M9 33l9-8 9 8"
        fill="none"
        strokeWidth="4.5"
      />
    </svg>
    <span aria-hidden>RACE</span>
  </span>
)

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

/** Logos officiels, dans leurs couleurs d'origine : à poser sur un fond clair. */
const BRANDS = {
  discord: (
    <svg aria-hidden="true" viewBox="0 0 256 199">
      <path
        d="M216.856 16.597A208.5 208.5 0 0 0 164.042 0c-2.275 4.113-4.933 9.645-6.766 14.046q-29.538-4.442-58.533 0c-1.832-4.4-4.55-9.933-6.846-14.046a207.8 207.8 0 0 0-52.855 16.638C5.618 67.147-3.443 116.4 1.087 164.956c22.169 16.555 43.653 26.612 64.775 33.193A161 161 0 0 0 79.735 175.3a136.4 136.4 0 0 1-21.846-10.632a109 109 0 0 0 5.356-4.237c42.122 19.702 87.89 19.702 129.51 0a132 132 0 0 0 5.355 4.237a136 136 0 0 1-21.886 10.653c4.006 8.02 8.638 15.67 13.873 22.848c21.142-6.58 42.646-16.637 64.815-33.213c5.316-56.288-9.08-105.09-38.056-148.36M85.474 135.095c-12.645 0-23.015-11.805-23.015-26.18s10.149-26.2 23.015-26.2s23.236 11.804 23.015 26.2c.02 14.375-10.148 26.18-23.015 26.18m85.051 0c-12.645 0-23.014-11.805-23.014-26.18s10.148-26.2 23.014-26.2c12.867 0 23.236 11.804 23.015 26.2c0 14.375-10.148 26.18-23.015 26.18"
        fill="#5865f2"
      />
    </svg>
  ),
  google: (
    <svg aria-hidden="true" viewBox="0 0 256 262">
      <path
        d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"
        fill="#4285f4"
      />
      <path
        d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"
        fill="#34a853"
      />
      <path
        d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"
        fill="#fbbc05"
      />
      <path
        d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"
        fill="#eb4335"
      />
    </svg>
  ),
}

export const BrandTile = ({ brand }: { brand: keyof typeof BRANDS }) => (
  <span className="grid size-[38px] shrink-0 place-items-center bg-ink [&>svg]:size-6">
    {BRANDS[brand]}
  </span>
)

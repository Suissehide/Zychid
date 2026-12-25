export const SKULL = [
  'M5 0h26l5 5v24l-6 6v13H6V35l-6-6V5z',
  'M6 14h10v8l-3 3H8l-2-3zM30 14H20v8l3 3h5l2-3zM18 26l3.5 6h-7zM12.5 39h3v9h-3zM20.5 39h3v9h-3z',
] as const

export const Skull = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    className={className}
    preserveAspectRatio="none"
    viewBox="0 0 36 48"
  >
    <path d={SKULL[0]} fill="#F2EE3C" />
    <path d={SKULL[1]} fill="#14111F" />
  </svg>
)

export const Logo = () => (
  <span className="display inline-flex items-center text-[31px] leading-[27px]">
    <span className="sr-only">Nuzlol</span>
    <span aria-hidden>NUZL</span>
    <Skull className="mx-px h-[25px] w-[18px]" />
    <span aria-hidden>L</span>
  </span>
)

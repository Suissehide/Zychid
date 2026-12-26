/** Le crâne de Lucide, en trait épais, avec des yeux pleins. Tracés posés sur 24 × 24. */
export const SKULL = {
  outline:
    'M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z',
  nose: 'm12.5 17-.5-1-.5 1z',
  eyes: 'M6.9 12a2.1 2.1 0 1 0 4.2 0 2.1 2.1 0 1 0-4.2 0M12.9 12a2.1 2.1 0 1 0 4.2 0 2.1 2.1 0 1 0-4.2 0',
}

export const Skull = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    className={className}
    preserveAspectRatio="none"
    viewBox="0 0 36 48"
  >
    <g
      stroke="#F2EE3C"
      strokeLinejoin="round"
      transform="translate(-5.48 -1.71) scale(1.957 2.143)"
    >
      <path d={SKULL.outline} fill="none" strokeWidth="2.4" />
      <path d={SKULL.nose} fill="#F2EE3C" strokeWidth="2" />
      <path d={SKULL.eyes} fill="#F2EE3C" stroke="none" />
    </g>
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

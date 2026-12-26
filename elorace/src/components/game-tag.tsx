import { cn } from '@zychid/ui/cn'

import type { GameId } from '../api'

export const GAMES: Record<GameId, string> = { lol: 'LoL', tft: 'TFT' }

const SIZES = {
  lg: 'h-9 px-3.5 text-[28px]',
  md: 'h-7 px-2.5 text-[20px]',
}

/** Le nom du jeu entre crochets, sans fond : on le distingue du statut. */
export const GameTag = ({
  game,
  size = 'md',
  className,
}: {
  game: GameId
  size?: keyof typeof SIZES
  className?: string
}) => (
  <span
    className={cn(
      'num relative inline-flex shrink-0 items-center leading-none',
      SIZES[size],
      className,
    )}
  >
    <span
      aria-hidden
      className="absolute inset-y-0 left-0 w-1.5 border-current border-y-2 border-l-2"
    />
    {GAMES[game]}
    <span
      aria-hidden
      className="absolute inset-y-0 right-0 w-1.5 border-current border-y-2 border-r-2"
    />
  </span>
)

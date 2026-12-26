import { ChampionImage } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Skull } from '@zychid/ui/logos'
import { useChampions } from '@zychid/ui/site/champions'

const frame = 'relative overflow-hidden'

export const FaceDown = ({ className }: { className?: string }) => (
  <span
    className={cn(
      frame,
      'grid place-items-center border-3 border-line bg-raised',
      className,
    )}
  >
    <Skull className="h-[42%] w-[44%]" />
  </span>
)

export const Turning = ({ className }: { className?: string }) => (
  <span className={cn(frame, className)}>
    <span className="absolute inset-0 bg-primary [clip-path:polygon(38%_4%,62%_0,62%_100%,38%_96%)]" />
  </span>
)

export function Revealed({
  championId,
  className,
}: {
  championId: number
  className?: string
}) {
  const { name, tile } = useChampions()
  const label = name(championId)
  return (
    <span
      className={cn(frame, 'flip-in flex flex-col bg-primary', className)}
      style={{ containerType: 'size' }}
    >
      <ChampionImage
        className="min-h-0 w-full flex-1"
        name={label}
        src={tile(championId)}
      />
      <span
        className="display grid h-[22%] shrink-0 place-items-center whitespace-nowrap text-ground leading-none"
        style={{ fontSize: `min(17cqw, ${155 / label.length}cqw, 44px)` }}
      >
        {label}
      </span>
    </span>
  )
}

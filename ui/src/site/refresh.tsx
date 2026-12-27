import { RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '../button'
import { useLanguage } from './language'

/** Secondes d'ici à une date, zéro une fois passée. */
function useSecondsTo(date: string | null) {
  const [now, setNow] = useState(Date.now)
  const at = date ? new Date(date).getTime() : 0
  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= at) {
        clearInterval(timer)
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [at])
  return Math.max(0, Math.ceil((at - now) / 1000))
}

/** Redemande les données à Riot, avec le temps d'attente entre deux lectures. */
export function RefreshButton({
  nextReadAt,
  isReading,
  onClick,
}: {
  nextReadAt: string | null
  isReading: boolean
  onClick: () => void
}) {
  const { t } = useLanguage()
  const left = useSecondsTo(nextReadAt)
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
  return (
    <Button
      aria-label={left > 0 && !isReading ? t.refresh.wait(clock) : undefined}
      className="tabular-nums"
      disabled={left > 0 && !isReading}
      onClick={onClick}
      pending={isReading && t.refresh.reading}
      size="sm"
      variant="secondary"
    >
      <RefreshCw aria-hidden />
      {left > 0 ? t.refresh.in(clock) : t.refresh.now}
    </Button>
  )
}

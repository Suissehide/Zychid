import { useMutation } from '@tanstack/react-query'
import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { Gauge, Note } from '@zychid/ui/data'
import { toast } from '@zychid/ui/feedback'
import { isCalm } from '@zychid/ui/motion'
import { api, queryClient, refresh } from '@zychid/ui/site/api'
import { useChampions } from '@zychid/ui/site/champions'
import { Heart, Pause, Plus, TriangleAlert, Zap } from 'lucide-react'
import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react'

import { type Member, queries, type Run, type Settings } from '../api'
import { useLanguage } from '../i18n'
import { isLeaving, isLocking, useStatus } from './team'

const TEAM = 5
/** En dessous, un doigt qui tremble reste un toucher. */
const THRESHOLD = 6

type Zone = 'team' | 'storage'
interface Slot {
  zone: Zone
  id: number | null
}
interface Move {
  a: number
  b: number | null
}
interface Drag {
  id: number
  x: number
  y: number
  over: string | null
}

/** Près du haut ou du bas de l'écran, la page défile pendant qu'on glisse. */
const EDGE = 90
const SPEED = 12

const slotKey = (zone: Zone, index: number) => `${zone}-${index}`

const slotAt = (x: number, y: number) =>
  document
    .elementsFromPoint(x, y)
    .map((element) => element.closest<HTMLElement>('[data-slot]'))
    .find(Boolean)?.dataset.slot ?? null

/** Le navigateur anime lui-même les cartes de leur ancienne place à la nouvelle. */
async function show(run: Run) {
  const put = () => queryClient.setQueryData(queries.run(run.id).queryKey, run)
  if (!document.startViewTransition || isCalm()) {
    put()
    return
  }
  await document.startViewTransition(async () => {
    put()
    // Laisse React Query puis React écrire la page avant la photo d'arrivée.
    await new Promise((done) => setTimeout(done, 30))
  }).updateCallbackDone
}

export function Storage({ run, picked: first }: { run: Run; picked?: number }) {
  const { t, errorText } = useLanguage()
  const { name } = useChampions()
  const isEditable = run.isMine && !run.endedAt
  const [picked, setPicked] = useState<number | null>(first ?? null)
  const [said, setSaid] = useState<{ text: string; tone: 'ok' | 'no' }>()
  const [undo, setUndo] = useState<Move>()
  const [drag, setDrag] = useState<Drag>()
  const press = useRef<{ id: number; x: number; y: number }>(null)
  const dragged = useRef(false)

  const zoneOf = (id: number): Zone =>
    run.team.some((member) => member.championId === id) ? 'team' : 'storage'
  const size = Math.max(TEAM, Math.ceil((run.storage.length + 1) / TEAM) * TEAM)
  const zones: Record<Zone, (Member | undefined)[]> = {
    team: Array.from({ length: TEAM }, (_, index) => run.team[index]),
    storage: Array.from({ length: size }, (_, index) => run.storage[index]),
  }

  const describe = ({ a, b }: Move) => {
    const isEntering = zoneOf(a) === 'storage'
    if (b === null) {
      return isEntering ? t.storage.enters(name(a)) : t.storage.leaves(name(a))
    }
    if (zoneOf(a) === zoneOf(b)) {
      return t.storage.order(name(a), name(b))
    }
    return isEntering
      ? t.storage.both(name(a), name(b))
      : t.storage.both(name(b), name(a))
  }

  const swap = useMutation({
    mutationFn: (move: Move) => api<Run>(`/runs/${run.id}/swap`, 'POST', move),
    onError: (error) => {
      toast(errorText(error), 'error')
      refresh('runs', run.id)
    },
  })
  const send = async (move: Move, text: string, isUndo: boolean) => {
    setPicked(null)
    if (swap.isPending) {
      return
    }
    const fresh = await swap.mutateAsync(move).catch(() => null)
    if (fresh) {
      await show(fresh)
      setSaid({ text, tone: 'ok' })
      // Refaire le même geste remet tout en place.
      setUndo(isUndo ? undefined : move)
      refresh('runs')
    }
  }
  const drop = (id: number, target: Slot) => {
    setPicked(null)
    if (
      target.id === id ||
      (target.id === null && target.zone === zoneOf(id))
    ) {
      return
    }
    if (target.id === null && zoneOf(id) === 'team' && run.team.length === 1) {
      setSaid({ text: t.storage.last, tone: 'no' })
      setUndo(undefined)
      return
    }
    const move = { a: id, b: target.id }
    send(move, describe(move), false)
  }
  const touch = (slot: Slot) => {
    if (dragged.current) {
      dragged.current = false
      return
    }
    if (picked !== null) {
      drop(picked, slot)
    } else if (slot.id !== null) {
      setPicked(slot.id)
    }
  }

  const pointer = {
    onPointerDown: (event: ReactPointerEvent, id: number) => {
      dragged.current = false
      if (event.button === 0) {
        press.current = { id, x: event.clientX, y: event.clientY }
        event.currentTarget.setPointerCapture(event.pointerId)
      }
    },
    onPointerMove: ({ clientX: x, clientY: y }: ReactPointerEvent) => {
      const from = press.current
      if (!from) {
        return
      }
      if (drag || Math.hypot(x - from.x, y - from.y) > THRESHOLD) {
        dragged.current = true
        setPicked(null)
        setDrag({ id: from.id, x, y, over: slotAt(x, y) })
      }
    },
    onPointerUp: () => {
      press.current = null
      if (drag?.over) {
        const [zone, index] = drag.over.split('-') as [Zone, string]
        drop(drag.id, { zone, id: zones[zone][+index]?.championId ?? null })
      }
      setDrag(undefined)
    },
    onPointerCancel: () => {
      press.current = null
      setDrag(undefined)
    },
  }

  const isDragging = drag !== undefined
  useEffect(() => {
    if (!isDragging) {
      return
    }
    const timer = setInterval(
      () =>
        setDrag((now) => {
          if (!now || (now.y > EDGE && now.y < innerHeight - EDGE)) {
            return now
          }
          const top = now.y <= EDGE ? -SPEED : SPEED
          scrollBy({ top, behavior: 'instant' })
          return { ...now, over: slotAt(now.x, now.y) }
        }),
      16,
    )
    return () => clearInterval(timer)
  }, [isDragging])

  useEffect(() => {
    const cancel = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        press.current = null
        setPicked(null)
        setDrag(undefined)
      }
    }
    addEventListener('keydown', cancel)
    return () => removeEventListener('keydown', cancel)
  }, [])

  const idle = () => {
    if (run.storage.length === 0) {
      return t.storage.none
    }
    return run.team.length < TEAM ? t.storage.freed : t.storage.idle
  }
  const message = () => {
    if (drag) {
      return {
        text: t.storage.drop,
        className: 'on-flat bg-primary text-ground',
      }
    }
    if (picked !== null) {
      return {
        text: t.storage.pick(name(picked)),
        className: 'on-flat bg-primary text-ground',
      }
    }
    if (said) {
      return {
        text: said.text,
        className: `${said.tone === 'ok' ? 'bg-ok' : 'bg-loss'} on-flat text-ground`,
      }
    }
    return { text: idle(), className: 'bg-surface text-ink' }
  }
  const { text, className } = message()
  const held = [...run.team, ...run.storage].find(
    (member) => member.championId === drag?.id,
  )

  const grid = (zone: Zone) => (
    <ul className="m-0 grid list-none grid-cols-5 gap-2 p-0 lg:gap-4">
      {zones[zone].map((member, index) => {
        const key = slotKey(zone, index)
        const id = member?.championId ?? null
        const isOver = drag?.over === key && drag.id !== id
        return (
          <li
            className={`relative flex min-h-[126px] min-w-0 border-2 border-dashed lg:min-h-[290px] ${drag ? 'border-muted' : 'border-line'} ${isOver ? 'z-10 outline-4 outline-primary outline-offset-2' : ''}`}
            data-slot={key}
            key={key}
          >
            {member ? (
              <Card
                isEditable={isEditable}
                isGone={drag?.id === id}
                isPicked={picked === id}
                isStored={zone === 'storage'}
                member={member}
                onClick={() => touch({ zone, id })}
                pointer={pointer}
                settings={run.settings}
              />
            ) : (
              <Empty
                isActive={isEditable && picked !== null}
                onClick={() => touch({ zone, id: null })}
              />
            )}
          </li>
        )
      })}
    </ul>
  )

  return (
    <div className="flex flex-col gap-6 lg:gap-7">
      {isEditable && (
        <div
          className={`flex min-h-[60px] items-center gap-3 py-2 pr-2.5 pl-4 ${className}`}
        >
          <span className="min-w-0 flex-1 font-bold" role="status">
            {text}
          </span>
          {undo && picked === null && !drag && (
            <Button
              onClick={() => send(undo, t.storage.undone, true)}
              size="sm"
              variant="dark"
            >
              {t.cancel}
            </Button>
          )}
        </div>
      )}
      <section className="flex flex-col gap-3">
        <ZoneTitle count={`${run.team.length}/${TEAM}`} title={t.tabs.team} />
        {grid('team')}
      </section>
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <ZoneTitle count={run.storage.length} title={t.storage.title} />
          {run.settings.isHardcore ? (
            <Note className="text-alert" icon={TriangleAlert}>
              {t.storage.hardcore}
            </Note>
          ) : (
            <Note className="text-muted" icon={Pause}>
              {t.storage.paused}
            </Note>
          )}
        </div>
        {grid('storage')}
      </section>
      <p className="m-0 text-muted text-nav">
        {run.settings.isHardcore ? t.storage.hardcoreRule : t.storage.rule}
      </p>
      {held && drag && (
        <span
          aria-hidden
          className="pointer-events-none fixed top-0 left-0 z-50 w-[92px] outline-4 outline-primary lg:w-[180px]"
          style={{
            transform: `translate(${drag.x}px, ${drag.y}px) translate(-50%, -50%) rotate(-3deg)`,
          }}
        >
          <Face member={held} settings={run.settings} />
        </span>
      )}
    </div>
  )
}

const ZoneTitle = ({
  title,
  count,
}: {
  title: string
  count: string | number
}) => (
  <span className="flex items-center gap-2.5">
    <h2 className="display m-0 text-[36px] leading-9 lg:text-[42px] lg:leading-[42px]">
      {title}
    </h2>
    <span className="num text-[28px] text-muted leading-[31px]">{count}</span>
  </span>
)

const Empty = ({
  isActive,
  onClick,
}: {
  isActive: boolean
  onClick: () => void
}) => {
  const { t } = useLanguage()
  const plus = <Plus aria-hidden size={20} />
  return isActive ? (
    <button
      aria-label={t.storage.slot}
      className="grid flex-1 place-items-center border-0 bg-transparent text-ink hover:bg-surface"
      onClick={onClick}
      type="button"
    >
      {plus}
    </button>
  ) : (
    <span className="grid flex-1 place-items-center text-muted">
      <span className="sr-only">{t.storage.slot}</span>
      {plus}
    </span>
  )
}

function Card({
  member,
  isEditable,
  isPicked,
  isGone,
  isStored,
  onClick,
  pointer,
  settings,
}: {
  member: Member
  isEditable: boolean
  isPicked: boolean
  isGone: boolean
  isStored: boolean
  onClick: () => void
  pointer: {
    onPointerDown: (event: ReactPointerEvent, id: number) => void
    onPointerMove: (event: ReactPointerEvent) => void
    onPointerUp: () => void
    onPointerCancel: () => void
  }
  settings: Settings
}) {
  const style = { viewTransitionName: `champion-${member.championId}` }
  const face = <Face isStored={isStored} member={member} settings={settings} />
  if (!isEditable) {
    return (
      <div className="min-w-0 flex-1" style={style}>
        {face}
      </div>
    )
  }
  return (
    <button
      aria-pressed={isPicked}
      className={`flex min-w-0 flex-1 cursor-grab touch-none select-none flex-col border-0 bg-surface p-0 text-left text-ink ${isPicked ? 'z-10 outline-4 outline-primary' : ''} ${isGone ? 'opacity-25' : ''}`}
      onClick={onClick}
      style={style}
      type="button"
      {...pointer}
      onPointerDown={(event) => pointer.onPointerDown(event, member.championId)}
    >
      {face}
    </button>
  )
}

function Face({
  member,
  isStored,
  settings,
}: {
  member: Member
  isStored?: boolean
  settings: Settings
}) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const status = useStatus()(member)
  const isPaused = isStored && !settings.isHardcore
  const { icon: Icon, text } = isPaused
    ? { icon: Pause, text: t.storage.pausedOne }
    : status
  const label = name(member.championId)
  const leaves = isLeaving(member)
  return (
    <span className="flex size-full flex-col bg-surface">
      <ChampionImage
        className="pointer-events-none h-[74px] w-full shrink-0 lg:h-[180px]"
        name={label}
        src={tile(member.championId)}
      />
      <span className="flex min-w-0 flex-col gap-1 p-1.5 lg:gap-1.5 lg:p-3">
        <span className="truncate font-bold text-xs lg:display lg:text-[30px] lg:leading-[30px]">
          {label}
        </span>
        <span
          className={`flex min-w-0 items-center gap-1.5 font-semibold text-xs max-lg:hidden ${isPaused ? 'text-muted' : status.className}`}
        >
          <Icon aria-hidden className="shrink-0" size={14} />
          <span className="truncate">{text}</span>
        </span>
        <span
          className={`num flex items-center gap-1 text-[20px] leading-[22px] lg:hidden ${leaves ? 'text-alert' : ''}`}
        >
          <Heart aria-hidden className="text-ink" size={14} />
          <span className="sr-only">{t.loyalty}</span>
          {member.loyalty}
        </span>
        <span className="flex flex-col max-lg:hidden">
          {(
            [
              [Heart, t.loyalty, member.loyalty, settings.loyalty, leaves],
              [
                Zap,
                t.energy,
                member.energy,
                settings.energy,
                isLocking(member),
              ],
            ] as const
          ).map(([GaugeIcon, gauge, value, max, danger]) => (
            <span
              className="grid grid-cols-[16px_minmax(0,1fr)] items-center gap-2"
              key={gauge}
            >
              <GaugeIcon aria-hidden size={16} />
              <Gauge
                compact
                danger={danger}
                label={gauge}
                max={max}
                text={t.gauge(gauge, value, max)}
                value={value}
              />
            </span>
          ))}
        </span>
      </span>
    </span>
  )
}

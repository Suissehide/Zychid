import { useMutation } from '@tanstack/react-query'
import { Button } from '@zychid/ui/button'
import { cn } from '@zychid/ui/cn'
import { Banner, Dialog, toast } from '@zychid/ui/feedback'
import { Unfold } from '@zychid/ui/motion'
import { api, refresh, useMe } from '@zychid/ui/site/api'
import { useRankName } from '@zychid/ui/site/riot-account'
import { ArrowLeftRight, GripVertical, Scale, UserMinus } from 'lucide-react'
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react'

import type { Challenge, Racer, Row, Team } from '../api'
import { statusOf } from '../challenge'
import { useLanguage } from '../i18n'
import { averageRank, balance, fullRank, gapOf, inputOf } from '../teams'
import { InviteButton } from './invite-link'
import { useLists } from './lists'
import { EmblemTile } from './team'
import { useDates } from './time'

/** « Sans équipe », comme zone où poser un joueur. */
const NONE = 'sans'

type Move = { userId: string; teamId: string | null }

const useAverage = () => {
  const rankName = useRankName()
  return (rows: Row[]) => {
    const points = averageRank(rows.map(({ rank }) => rank))
    return points === null ? undefined : rankName(fullRank(points))
  }
}

export function TeamBoard({
  challenge,
  onRemove,
}: {
  challenge: Challenge
  onRemove: (player: Row) => void
}) {
  const { t, errorText } = useLanguage()
  const { day } = useDates()
  const me = useMe()
  const [isBalancing, setIsBalancing] = useState(false)
  const rows: Row[] = challenge.players
  const status = statusOf(challenge)
  const isOpen = status === 'upcoming'
  const size = challenge.teamSize ?? 0
  const teams = [...challenge.teams].sort((a, b) => a.order - b.order)
  const alone = rows.filter(({ teamId }) => !teamId)
  const inTeam = (id: string) => rows.filter(({ teamId }) => teamId === id)
  const gap = gapOf(teams.map(({ id }) => inTeam(id).length))
  const mine = rows.find(({ userId }) => userId === me?.id)?.teamId
  const save = useMutation({
    mutationFn: (players: Move[]) =>
      api(`/challenges/${challenge.id}/teams`, 'PUT', { players }),
    onSuccess: async () => {
      await refresh('challenges')
      toast(t.teams.moved)
    },
    onError: (error) => {
      refresh('challenges')
      toast(errorText(error), 'error')
    },
  })
  const drag = useDrag((userId, zone) => {
    const teamId = zone === NONE ? null : zone
    if (rows.find((row) => row.userId === userId)?.teamId !== teamId) {
      save.mutate([{ userId, teamId }])
    }
  })
  const cards = (players: Row[]) =>
    players.map((player) => (
      <PlayerCard
        drag={drag}
        isLocked={!isOpen}
        isOwner={player.userId === challenge.owner.id}
        key={player.id}
        onMove={(teamId) => save.mutate([{ userId: player.userId, teamId }])}
        onRemove={status === 'done' ? undefined : () => onRemove(player)}
        player={player}
        teams={teams.map((team) => ({
          ...team,
          isFull: inTeam(team.id).length >= size,
        }))}
      />
    ))
  return (
    <div className="flex flex-col gap-7">
      {status === 'active' && (
        <Banner title={t.teams.lockedTitle}>
          {t.teams.lockedText(day(challenge.startsAt))}
        </Banner>
      )}
      {isOpen && (
        <>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <p className="m-0 text-muted text-nav max-lg:order-last">
              <span className="max-lg:hidden">{t.teams.manageHint}</span>
              <span className="lg:hidden">{t.teams.manageHintShort}</span>
            </p>
            <div className="flex shrink-0 gap-2.5 max-lg:*:flex-1">
              <Button onClick={() => setIsBalancing(true)}>
                <Scale aria-hidden />
                {t.teams.balance}
              </Button>
              {challenge.invite && (
                <InviteButton
                  code={challenge.invite.code}
                  name={challenge.name}
                />
              )}
            </div>
          </div>
          <Warnings alone={alone} challenge={challenge} gap={gap} />
        </>
      )}
      {(alone.length > 0 || drag.held) && isOpen && (
        <section
          className={cn(
            'flex flex-col gap-2 lg:w-[calc(25%-12px)]',
            drag.zone === NONE && 'outline-3 outline-primary outline-offset-4',
          )}
          data-zone={NONE}
        >
          <h2 className="display m-0 flex items-center gap-2.5 text-[26px] leading-[30px]">
            {t.teams.none}
            <span className="num text-[22px] text-muted">{alone.length}</span>
          </h2>
          {cards(alone)}
        </section>
      )}
      <div className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
        {teams.map((team) => (
          <section
            className={cn(
              'flex min-w-0 flex-col gap-2',
              drag.zone === team.id &&
                'outline-3 outline-primary outline-offset-4',
            )}
            data-zone={team.id}
            key={team.id}
          >
            <TeamHead
              isMine={team.id === mine}
              members={inTeam(team.id)}
              size={size}
              team={team}
            />
            {cards(inTeam(team.id))}
            {Array.from(
              { length: Math.max(0, size - inTeam(team.id).length) },
              (_, index) => index,
            ).map((slot) => (
              <span
                className="grid h-[60px] place-items-center border-2 border-line border-dashed font-semibold text-muted text-sm"
                key={slot}
              >
                {t.teams.freeSlot}
              </span>
            ))}
          </section>
        ))}
      </div>
      <Balance
        challenge={challenge}
        mine={mine}
        onClose={() => setIsBalancing(false)}
        onConfirm={save.mutate}
        open={isBalancing}
      />
    </div>
  )
}

function Warnings({
  challenge,
  alone,
  gap,
}: {
  challenge: Challenge
  alone: Row[]
  gap?: { most: number; least: number }
}) {
  const { t, list } = useLists()
  return (
    <div className="flex flex-col gap-3 empty:hidden lg:max-w-[600px]">
      {alone.length > 0 && (
        <Banner
          title={t.teams.alone(list(alone), alone.length > 1)}
          tone="alert"
        >
          {t.teams.aloneText}
        </Banner>
      )}
      {gap && gap.least > 0 && (
        <Banner title={t.teams.against(gap.most, gap.least)} tone="alert">
          {challenge.rankBy === 'final' ? t.teams.unevenRank : t.teams.unevenLp}
        </Banner>
      )}
    </div>
  )
}

function TeamHead({
  team,
  members,
  size,
  isMine,
}: {
  team: Team
  members: Row[]
  size: number
  isMine: boolean
}) {
  const { t } = useLanguage()
  const average = useAverage()(members)
  return (
    <header className="flex items-center gap-3">
      <EmblemTile
        emblem={team.emblem}
        size={40}
        tone={isMine ? 'mine' : 'plain'}
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <h2 className="display m-0 truncate text-[26px] leading-7">
          {team.name}
        </h2>
        <span className="truncate font-semibold text-muted text-xs">
          {average ? t.teams.average(average) : t.teams.noAverage}
        </span>
      </span>
      <span className="num text-[22px] text-muted">
        {members.length}/{size}
      </span>
    </header>
  )
}

interface Drag {
  /** Le joueur tenu, et la zone sous le doigt. */
  held?: string
  zone?: string
  start: (event: PointerEvent<HTMLElement>, userId: string) => void
}

/** Glisser à la souris ou au doigt, sans dépendre du glisser-déposer du navigateur. */
function useDrag(onDrop: (userId: string, zone: string) => void): Drag {
  const [held, setHeld] = useState<string>()
  const [zone, setZone] = useState<string>()
  const drop = useRef(onDrop)
  drop.current = onDrop
  useEffect(() => {
    if (!held) {
      return
    }
    const zoneAt = (event: globalThis.PointerEvent) =>
      document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-zone]')?.dataset.zone
    const move = (event: globalThis.PointerEvent) => setZone(zoneAt(event))
    const stop = () => {
      setHeld(undefined)
      setZone(undefined)
    }
    const end = (event: globalThis.PointerEvent) => {
      const target = zoneAt(event)
      stop()
      if (target) {
        drop.current(held, target)
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', stop)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', stop)
    }
  }, [held])
  return {
    held,
    zone,
    start: (event, userId) => {
      // Au doigt, le toucher garde la main sur l'élément de départ.
      event.currentTarget.releasePointerCapture?.(event.pointerId)
      event.preventDefault()
      setHeld(userId)
    },
  }
}

function PlayerCard({
  player,
  teams,
  drag,
  isLocked,
  isOwner,
  onMove,
  onRemove,
}: {
  player: Row
  teams: (Team & { isFull: boolean })[]
  drag: Drag
  isLocked: boolean
  isOwner: boolean
  onMove: (teamId: string | null) => void
  onRemove?: () => void
}) {
  const { t } = useLanguage()
  const rankName = useRankName()
  const [isOpen, setIsOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const isHeld = drag.held === player.userId
  const close = () => {
    setIsOpen(false)
    button.current?.focus()
  }
  return (
    <div className={cn('flex flex-col gap-1.5', isHeld && 'opacity-60')}>
      <div
        className={cn(
          'flex min-h-16 items-center gap-2 bg-surface py-2.5 pr-2 pl-2',
          (isOpen || isHeld) && 'outline-3 outline-primary',
          !isLocked && 'lg:cursor-grab',
        )}
      >
        {!isLocked && (
          <span
            aria-hidden
            className="-my-2.5 grid w-7 shrink-0 touch-none place-items-center self-stretch text-muted"
            onPointerDown={(event) => drag.start(event, player.userId)}
          >
            <GripVertical size={20} />
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-bold">{player.displayName}</span>
          <span className="truncate font-semibold text-muted text-xs">
            {player.rank ? rankName(player.rank) : t.account.unranked}
          </span>
        </span>
        {onRemove && !isOwner && (
          <button
            aria-label={t.manage.removeWho(player.displayName)}
            className="grid size-11 shrink-0 place-items-center border-0 bg-transparent text-muted hover:bg-raised hover:text-ink"
            onClick={onRemove}
            title={t.manage.remove}
            type="button"
          >
            <UserMinus aria-hidden size={20} />
          </button>
        )}
        <Button
          aria-expanded={isOpen}
          aria-label={
            isLocked ? undefined : t.teams.moveWho(player.displayName)
          }
          disabled={isLocked}
          onClick={() => setIsOpen(!isOpen)}
          ref={button}
          size="sm"
          variant="secondary"
        >
          <ArrowLeftRight aria-hidden />
          {isLocked ? t.teams.lockedMove : t.teams.move}
        </Button>
      </div>
      <Unfold className="not-data-open:-mt-1.5" open={isOpen}>
        <Destinations
          onClose={close}
          onPick={(teamId) => {
            setIsOpen(false)
            onMove(teamId)
          }}
          player={player}
          teams={teams}
        />
      </Unfold>
    </div>
  )
}

/** Les équipes où aller : les flèches choisissent, Entrée pose, Échap annule. */
function Destinations({
  player,
  teams,
  onPick,
  onClose,
}: {
  player: Row
  teams: (Team & { isFull: boolean })[]
  onPick: (teamId: string | null) => void
  onClose: () => void
}) {
  const { t } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const optionsIn = () => [
    ...(ref.current?.querySelectorAll<HTMLButtonElement>(
      'button:not(:disabled)',
    ) ?? []),
  ]
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus()
  }, [])
  const follow = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (step) {
      event.preventDefault()
      const options = optionsIn()
      const at = options.indexOf(document.activeElement as HTMLButtonElement)
      options.at((at + step) % options.length)?.focus()
    }
    if (event.key === 'Escape') {
      onClose()
    }
  }
  const option =
    'flex min-h-11 w-full items-center gap-2.5 border-0 bg-transparent px-3 text-left font-bold text-ink text-nav hover:bg-raised focus-visible:bg-raised focus-visible:outline-offset-[-3px] disabled:bg-transparent disabled:text-muted'
  return (
    // biome-ignore lint/a11y/useSemanticElements: un groupe de boutons, sans légende de formulaire.
    <div
      aria-label={t.teams.whereTo}
      className="border border-muted bg-surface"
      onKeyDown={follow}
      ref={ref}
      role="group"
    >
      <span className="block px-3 pt-3 pb-1 font-semibold text-muted text-xs">
        {t.teams.whereTo}
      </span>
      {teams
        .filter(({ id }) => id !== player.teamId)
        .map(({ id, name, emblem, isFull }) => (
          <button
            className={option}
            disabled={isFull}
            key={id}
            onClick={() => onPick(id)}
            type="button"
          >
            <EmblemTile emblem={emblem} size={28} />
            <span className="min-w-0 flex-1 truncate">{name}</span>
            {isFull && (
              <span className="font-semibold text-xs">{t.teams.full}</span>
            )}
          </button>
        ))}
      {player.teamId && (
        <button className={option} onClick={() => onPick(null)} type="button">
          <span
            aria-hidden
            className="size-7 border-2 border-muted border-dashed"
          />
          {t.teams.none}
        </button>
      )}
    </div>
  )
}

/** Montre qui irait où, avant d'enregistrer. */
function Balance({
  challenge,
  mine,
  open,
  onClose,
  onConfirm,
}: {
  challenge: Challenge
  mine?: string | null
  open: boolean
  onClose: () => void
  onConfirm: (players: Move[]) => void
}) {
  const { t, list } = useLists()
  const averageOf = useAverage()
  const rows: Racer[] = challenge.players
  const teams = (inputOf(challenge)?.list ?? []).flatMap(({ id, ...team }) =>
    id ? [{ id, ...team }] : [],
  )
  const placed = balance(rows, teams)
  const moving = rows.filter(
    ({ userId, teamId }) => placed.get(userId) !== teamId,
  )
  const averageText = (members: Row[]) => {
    const average = averageOf(members)
    const ranked = members.filter(({ rank }) => rank?.tier).length
    if (!average) {
      return t.teams.noAverage
    }
    return ranked < members.length ? t.teams.ranks(average, ranked) : average
  }
  return (
    <Dialog onClose={onClose} open={open} title={t.teams.balanceAsk}>
      <p className="m-0 text-nav">
        {moving.length
          ? t.teams.balanceText(list(moving), moving.length > 1)
          : t.teams.balanced}
      </p>
      <ul className="m-0 list-none p-0">
        {teams.map((team) => {
          const members = rows.filter(
            ({ userId }) => placed.get(userId) === team.id,
          )
          return (
            <li
              className="flex min-h-[50px] items-center gap-2.5 border-line border-t-2"
              key={team.id}
            >
              <EmblemTile
                emblem={team.emblem}
                size={32}
                tone={team.id === mine ? 'mine' : 'plain'}
              />
              <span className="min-w-0 flex-1 py-2 font-bold text-nav">
                {list(members) || t.teams.empty}
              </span>
              <span className="shrink-0 font-semibold text-muted text-xs">
                {members.length > 0 && averageText(members)}
              </span>
            </li>
          )
        })}
      </ul>
      <div className="flex justify-end gap-2.5">
        <Button onClick={onClose} size="sm" variant="secondary">
          {t.cancel}
        </Button>
        {moving.length > 0 && (
          <Button
            onClick={() => {
              onClose()
              onConfirm(
                moving.map(({ userId }) => ({
                  userId,
                  teamId: placed.get(userId) ?? null,
                })),
              )
            }}
            size="sm"
          >
            {t.teams.confirm}
          </Button>
        )}
      </div>
    </Dialog>
  )
}

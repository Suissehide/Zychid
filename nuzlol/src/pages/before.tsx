import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Note } from '@zychid/ui/data'
import { EmptyState } from '@zychid/ui/feedback'
import { PageTitle } from '@zychid/ui/layout'
import { useChampions } from '@zychid/ui/site/champions'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import {
  ArrowRight,
  Dices,
  DoorOpen,
  Lock,
  Plus,
  TriangleAlert,
} from 'lucide-react'
import type { CSSProperties } from 'react'

import { type Member, queries, type Run, type RunCard } from '../api'
import { Freshness } from '../components/freshness'
import { aliveCount, byUrgency, isLeaving, isLocking } from '../components/team'
import { useLanguage } from '../i18n'

const TEAM = 5

const lastPlayed = (run: RunCard) => run.lastGame?.endedAt ?? run.startedAt

/** Le run d'où l'on vient passe en premier, puis le dernier joué. */
export function BeforePage({ first }: { first?: string }) {
  const { t } = useLanguage()
  const { data, error } = useQuery(queries.runs)
  useTitle(t.before.title)
  if (error && !data) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  const active = data
    .filter((run) => !run.endedAt)
    .sort(
      (a, b) =>
        Number(b.id === first) - Number(a.id === first) ||
        lastPlayed(b).localeCompare(lastPlayed(a)),
    )
  return (
    <Page className="gap-8 lg:gap-12">
      <div className="flex flex-col gap-3">
        <PageTitle>{t.before.title}</PageTitle>
        {active.length > 0 && (
          <p className="m-0 max-w-[720px] font-semibold text-muted">
            {t.before.rule}
          </p>
        )}
      </div>
      {active.map((run) => (
        <Reminder id={run.id} key={run.id} />
      ))}
      {active.length === 0 && (
        <EmptyState text={t.before.emptyText} title={t.home.idleTitle}>
          <Button asChild>
            <Link to="/commencer">
              {t.nav.start}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </EmptyState>
      )}
    </Page>
  )
}

function Reminder({ id }: { id: string }) {
  const { t } = useLanguage()
  const { data: run, error } = useQuery(queries.run(id))
  if (error && !run) {
    return <Problem error={error} />
  }
  // Une partie lue entre-temps a pu finir le run.
  if (!run || run.endedAt) {
    return null
  }
  const isLast = aliveCount(run) === 1
  const team = byUrgency(run.team)
  const playable = team.filter((member) => member.rest === 0)
  const isUrgent = (member: Member) => !isLast && isLeaving(member)
  const queues = run.queues
    .map((queue) => t.create.queue[queue])
    .join(t.create.or)
  return (
    <section
      aria-label={run.name}
      className="flex flex-col gap-5 border-line border-t-2 pt-5"
    >
      <div className="flex flex-col gap-2">
        <h2 className="display m-0 break-words text-[42px] leading-[42px]">
          <Link
            className="text-ink no-underline hover:underline"
            params={{ runId: run.id }}
            to="/runs/$runId"
          >
            {run.name}
          </Link>
        </h2>
        <span className="font-semibold text-muted text-nav">
          {t.before.counts(queues)}
        </span>
        <Freshness run={run} />
      </div>
      <ToDo run={run} />
      {isLast && (
        <Note className="font-bold text-alert" icon={TriangleAlert}>
          {t.member.last}. {t.hero.lastText}
        </Note>
      )}
      <div
        className="flex flex-col gap-5 lg:grid lg:gap-4"
        style={{
          gridTemplateColumns: `repeat(${Math.max(TEAM, team.length)}, minmax(0, 1fr))`,
        }}
      >
        <Group
          isLast={isLast}
          members={playable.filter(isUrgent)}
          title={t.before.leaving}
        />
        <Group
          isLast={isLast}
          members={playable.filter((member) => !isUrgent(member))}
          title={t.before.ready}
        />
        <Group
          isLast={isLast}
          members={team.filter((member) => member.rest > 0)}
          title={t.before.locked}
        />
      </div>
      {run.storage.length > 0 && (
        <p className="m-0 text-muted text-nav">
          {t.before.stored(run.storage.length)}
        </p>
      )}
    </section>
  )
}

/** Ce qui ne compte que si c'est fait avant le début de la partie. */
function ToDo({ run }: { run: Run }) {
  const { t } = useLanguage()
  const hasSlot = run.team.length < TEAM && run.storage.length > 0
  const link = 'text-ink underline'
  return (
    (run.spins > 0 || hasSlot) && (
      <div className="flex flex-col items-start gap-2">
        {run.spins > 0 && (
          <Note className="text-primary" icon={Dices}>
            <Link className={link} params={{ runId: run.id }} to="/runs/$runId">
              {t.before.spin(run.spins)}
            </Link>
          </Note>
        )}
        {hasSlot && (
          <Note className="text-primary" icon={Plus}>
            <Link
              className={link}
              params={{ runId: run.id }}
              search={{ onglet: 'stockage' }}
              to="/runs/$runId"
            >
              {t.before.slot}
            </Link>
          </Note>
        )}
      </div>
    )
  )
}

function Group({
  title,
  members,
  isLast,
}: {
  title: string
  members: Member[]
  isLast: boolean
}) {
  return members.length > 0 ? (
    <div
      className="flex flex-col gap-3"
      style={{ gridColumn: `span ${members.length}` }}
    >
      <h3 className="display m-0 text-[28px] leading-7">{title}</h3>
      <ul
        className="m-0 grid list-none grid-cols-3 gap-3 p-0 sm:grid-cols-5 lg:grid-cols-(--columns) lg:gap-4"
        style={
          {
            '--columns': `repeat(${members.length}, minmax(0, 1fr))`,
          } as CSSProperties
        }
      >
        {members.map((member) => (
          <Choice isLast={isLast} key={member.championId} member={member} />
        ))}
      </ul>
    </div>
  ) : null
}

function Choice({ member, isLast }: { member: Member; isLast: boolean }) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const label = name(member.championId)
  const isLocked = member.rest > 0
  const leaves = !isLast && isLeaving(member)
  return (
    <li className="flex min-w-0 flex-col gap-1">
      <ChampionImage
        className={cn(
          'aspect-square w-full',
          leaves && !isLocked && 'border-4 border-alert',
          isLocked && 'opacity-80 grayscale',
        )}
        name={label}
        src={tile(member.championId)}
      />
      <span className="display truncate text-[26px] leading-[28px] lg:text-[32px] lg:leading-[34px]">
        {label}
      </span>
      {isLocked && (
        <Note className="text-xs" icon={Lock} size={14}>
          {t.member.locked(member.rest)}
        </Note>
      )}
      {leaves && (
        <Note className="text-alert text-xs" icon={DoorOpen} size={14}>
          {t.before.leavesIn(member.loyalty)}
        </Note>
      )}
      {!isLast && isLocking(member) && (
        <Note className="text-alert text-xs" icon={Lock} size={14}>
          {t.before.locks}
        </Note>
      )}
    </li>
  )
}

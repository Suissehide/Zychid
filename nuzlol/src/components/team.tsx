import {
  ChampionPortrait,
  type PortraitState,
  Versus,
} from '@zychid/ui/champion'
import { Gauge, Note } from '@zychid/ui/data'
import { useChampions } from '@zychid/ui/site/champions'
import {
  CircleCheck,
  DoorOpen,
  Lock,
  type LucideIcon,
  Skull,
  TriangleAlert,
} from 'lucide-react'

import {
  DEFAULTS,
  type Fallen,
  type Game,
  type Member,
  type RunCard,
  type Settings,
} from '../api'
import { useLanguage } from '../i18n'

export const isLeaving = (member: Member) => member.loyalty <= 3
export const isLocking = (member: Member) =>
  member.rest === 0 && member.energy === 1
export const isInDanger = (member: Member) =>
  isLeaving(member) || isLocking(member)

/** Du plus urgent au plus tranquille ; un champion verrouillé passe après. */
export const byUrgency = (team: Member[]) =>
  [...team].sort(
    (a, b) =>
      Number(isInDanger(b)) - Number(isInDanger(a)) || a.loyalty - b.loyalty,
  )

/** Le champion à jouer en premier : un verrouillé ne ferait rien gagner. */
export const nextUp = (team: Member[]) =>
  byUrgency(team).find((member) => member.rest === 0) ?? byUrgency(team)[0]

/** Champions en vie, équipe et stockage compris. */
export const aliveCount = (run: Pick<RunCard, 'team' | 'storage'>) =>
  run.team.length + run.storage.length

export const portraitState = (member: Member): PortraitState => {
  if (member.rest > 0) {
    return 'locked'
  }
  return isInDanger(member) ? 'danger' : 'alive'
}

export function useStatus() {
  const { t } = useLanguage()
  return (
    member: Member,
    isLast = false,
  ): { icon: LucideIcon; text: string; className: string } => {
    if (isLast) {
      return {
        icon: TriangleAlert,
        text: t.member.last,
        className: 'text-alert',
      }
    }
    if (member.rest > 0) {
      return {
        icon: Lock,
        text: t.member.locked(member.rest),
        className: 'text-ink',
      }
    }
    if (!isInDanger(member)) {
      return {
        icon: CircleCheck,
        text: t.member.ready,
        className: 'text-muted',
      }
    }
    const both = isLeaving(member) && isLocking(member)
    const one = isLeaving(member) ? t.member.leaving : t.member.locking
    return {
      icon: TriangleAlert,
      text: both ? t.member.both : one,
      className: 'text-alert',
    }
  }
}

function Gauges({
  member,
  flat,
  isLast = false,
  settings = DEFAULTS,
}: {
  member: Member
  settings?: Settings
  flat?: boolean
  isLast?: boolean
}) {
  const { t } = useLanguage()
  return (
    <div className="flex flex-col gap-0.5">
      <Gauge
        danger={isLeaving(member)}
        flat={flat}
        label={t.loyalty}
        max={settings.loyalty}
        text={t.gauge(t.loyalty, member.loyalty, settings.loyalty)}
        value={member.loyalty}
      />
      <Gauge
        danger={isLocking(member)}
        flat={flat}
        label={t.energy}
        max={settings.energy}
        suspended={isLast}
        text={
          isLast
            ? t.gaugeOff
            : t.gauge(t.energy, member.energy, settings.energy)
        }
        value={member.energy}
      />
    </div>
  )
}

export function HeroPanel({
  run,
  isExample,
}: {
  run: Pick<RunCard, 'team' | 'storage'> & { settings?: Settings }
  /** Dans la page d'accueil publique : nom plus grand, sans conseil. */
  isExample?: boolean
}) {
  const { t } = useLanguage()
  const { name, art } = useChampions()
  const member = nextUp(run.team)
  const status = useStatus()
  if (!member) {
    return null
  }
  const isLast = aliveCount(run) === 1
  const danger = isLast || isInDanger(member)
  const { icon: Icon, text } = status(member, isLast)
  const advice = isLeaving(member)
    ? t.hero.leavesIn(member.loyalty)
    : t.hero.locking
  if (isExample) {
    return (
      <Versus {...art(member.championId)} tone="alert">
        <div className="mb-2 flex items-end justify-between gap-2 @min-[720px]:flex-col @min-[720px]:items-start">
          <span className="display text-[88px] leading-[78px] @min-[720px]:text-[clamp(72px,13.2cqw,112px)] @min-[720px]:leading-[0.9]">
            {name(member.championId)}
          </span>
          <span className="mb-1.5 inline-flex items-center gap-1.5 font-bold text-nav @min-[720px]:mb-0 @min-[720px]:text-[19px]">
            <Icon aria-hidden size={20} />
            <span>
              {text}
              <span className="@max-[720px]:hidden">{t.landing.playNow}</span>
            </span>
          </span>
        </div>
        <Gauges flat member={member} />
      </Versus>
    )
  }
  return (
    <Versus {...art(member.championId)} tone={danger ? 'alert' : 'primary'}>
      <h2 className="display m-0 break-words text-[clamp(56px,17cqw,84px)] leading-[0.92]">
        {name(member.championId)}
      </h2>
      <span className="mt-2 mb-3 inline-flex items-center gap-2 font-bold">
        <Icon aria-hidden size={20} />
        {danger ? text : t.hero.ready}
      </span>
      <Gauges flat isLast={isLast} member={member} settings={run.settings} />
      {danger && (
        <span className="mt-3 font-semibold text-sm">
          {isLast ? t.hero.last : advice}
        </span>
      )}
    </Versus>
  )
}

export function StartPanel({
  championId,
  queues,
}: {
  championId: number
  queues: number[]
}) {
  const { t } = useLanguage()
  const { art } = useChampions()
  const names = queues.map((queue) => t.create.queue[queue]).join(t.create.or)
  return (
    <Versus {...art(championId)} tone="primary">
      <h2 className="display m-0 text-[64px] leading-[60px]">
        {t.hero.startTitle}
      </h2>
      <p className="mt-3 mb-0 max-w-[420px] font-semibold">
        {t.hero.startText(names)}
      </p>
    </Versus>
  )
}

function TeamRow({
  member,
  isLast,
  settings,
}: {
  member: Member
  isLast: boolean
  settings?: Settings
}) {
  const { name, tile } = useChampions()
  const { icon, text, className } = useStatus()(member, isLast)
  const label = name(member.championId)
  return (
    <li className="flex items-center gap-3.5 border-line border-t-2 px-5 py-2.5 first:border-t-0 lg:py-3.5 lg:pr-6 lg:pl-0">
      <ChampionPortrait
        name={label}
        size={76}
        src={tile(member.championId)}
        state={portraitState(member)}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <span className="display text-[32px] leading-8">{label}</span>
          <Note className={`font-bold text-xs ${className}`} icon={icon}>
            {text}
          </Note>
        </div>
        <Gauges isLast={isLast} member={member} settings={settings} />
      </div>
    </li>
  )
}

export function Team({
  team,
  isLast = false,
  settings,
}: {
  team: Member[]
  settings?: Settings
  isLast?: boolean
}) {
  return (
    <ul className="m-0 list-none p-0">
      {byUrgency(team).map((member) => (
        <TeamRow
          isLast={isLast}
          key={member.championId}
          member={member}
          settings={settings}
        />
      ))}
    </ul>
  )
}

/** Parties jouées par le run pendant que le champion était vivant. */
export function lasted(
  { championId, game }: Pick<Fallen, 'championId' | 'game'>,
  history: Game[],
) {
  const joined = history.find((one) =>
    one.events.some(
      (event) => event.type === 'captured' && event.championId === championId,
    ),
  )
  return Math.max(0, game - 1 - (joined?.number ?? 0))
}

export function Grave({
  fallen,
  history,
  epitaph,
}: {
  fallen: Fallen
  history: Game[]
  epitaph?: boolean
}) {
  const { t } = useLanguage()
  const { name, key, tile } = useChampions()
  const label = name(fallen.championId)
  const left = fallen.cause === 'left'
  const died = fallen.cause === 'linked' ? t.grave.linked : t.grave.died
  const plain = left ? t.grave.noLoyalty : t.grave.held(lasted(fallen, history))
  return (
    <li className="flex items-center gap-3">
      <ChampionPortrait
        name={label}
        size={64}
        src={tile(fallen.championId)}
        state={left ? 'left' : 'dead'}
      />
      <div className="flex min-w-0 flex-col">
        <span className="display text-[26px] text-muted leading-[26px] line-through decoration-3">
          {label}
        </span>
        <Note className="text-xs" icon={left ? DoorOpen : Skull} size={14}>
          {left ? t.grave.left(fallen.game) : died(fallen.game)}
        </Note>
        <span className="text-muted text-xs">
          {(epitaph && t.epitaphs[key(fallen.championId)]) || plain}
        </span>
      </div>
    </li>
  )
}

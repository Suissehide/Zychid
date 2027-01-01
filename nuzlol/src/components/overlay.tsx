import { ChampionImage, ChampionPortrait } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Gauge, Note } from '@zychid/ui/data'
import { useReorder } from '@zychid/ui/motion'
import { useChampions } from '@zychid/ui/site/champions'
import {
  OverlayPage,
  OverlaySettings,
  type Sizes,
} from '@zychid/ui/site/overlay'
import type { Format } from '@zychid/ui/site/overlay-page'
import { Heart, Lock, Skull, TriangleAlert, Zap } from 'lucide-react'

import { type Member, queries, type Run, type RunCard } from '../api'
import { useLanguage } from '../i18n'
import {
  aliveCount,
  isInDanger,
  isLeaving,
  isLocking,
  MAX_ENERGY,
  MAX_LOYALTY,
  portraitState,
  useStatus,
} from './team'

const SIZES: Sizes = { bandeau: [960, 132], colonne: [360, 590] }
const TEAM = 5
const GRAVES = { bandeau: 2, colonne: 5 }

export const RunOverlayPage = ({
  id,
  format,
}: {
  id: string
  format?: Format
}) => (
  <OverlayPage query={queries.overlay(id)}>
    {(run) => <View format={format} run={run} />}
  </OverlayPage>
)

/** Dans mon run : de quoi le montrer pendant un live. */
export function RunOverlay({ run }: { run: Run }) {
  const { t } = useLanguage()
  return (
    run.overlayKey && (
      <OverlaySettings
        overlayKey={run.overlayKey}
        sizes={SIZES}
        subject={run.name}
        text={t.overlayText}
      >
        {(format) => <View format={format} run={run} />}
      </OverlaySettings>
    )
  )
}

const View = ({ run, format }: { run: RunCard; format?: Format }) =>
  format === 'colonne' ? <Column run={run} /> : <Band run={run} />

/** Les victoires sur l'aplat jaune, coupé à 12 degrés comme ailleurs. */
function Score({ run, className }: { run: RunCard; className: string }) {
  const { t } = useLanguage()
  return (
    <div
      className={cn(
        'flex shrink-0 items-center gap-2.5 bg-primary pl-3.5 text-ground',
        className,
      )}
    >
      <span className="num text-[76px] leading-none">{run.wins}</span>
      <span className="flex flex-col font-bold text-nav leading-[21px]">
        <span>{t.wins(run.wins)}</span>
        <span>
          {run.captures} {t.captures(run.captures)}
        </span>
      </span>
    </div>
  )
}

function Graves({ run, count }: { run: RunCard; count: number }) {
  const { name, tile } = useChampions()
  return run.fallen
    .slice(-count)
    .reverse()
    .map(({ championId, cause }) => (
      <ChampionPortrait
        key={championId}
        name={name(championId)}
        size={44}
        src={tile(championId)}
        state={cause === 'left' ? 'left' : 'dead'}
      />
    ))
}

function BandMember({ member, isLast }: { member: Member; isLast: boolean }) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const { championId, loyalty, rest } = member
  const isAlert = isLast || (rest === 0 && isInDanger(member))
  return (
    <li className="flex min-w-0 flex-col">
      <span className="relative block h-[62px]">
        <ChampionImage
          className={cn('size-full', rest > 0 && 'opacity-80 grayscale')}
          initials={0.3}
          name={name(championId)}
          src={tile(championId)}
        />
        {isAlert && (
          <span className="absolute inset-0 border-4 border-alert">
            <TriangleAlert
              className="absolute top-0 right-0 bg-alert p-0.5 text-ground"
              size={22}
            />
          </span>
        )}
        {rest > 0 && (
          <Lock
            className="absolute top-0 right-0 bg-ink p-1 text-ground"
            size={24}
          />
        )}
      </span>
      <span className="display truncate pt-1 text-[22px] leading-6">
        {name(championId)}
      </span>
      <Gauge
        compact
        danger={isLeaving(member)}
        label={t.loyalty}
        max={MAX_LOYALTY}
        text={t.gauge(t.loyalty, loyalty, MAX_LOYALTY)}
        value={loyalty}
      />
    </li>
  )
}

function Band({ run }: { run: RunCard }) {
  const { t } = useLanguage()
  const isLast = aliveCount(run) === 1
  return (
    <section
      aria-label={run.name}
      className="flex h-[132px] w-[960px] bg-ground text-ink [clip-path:polygon(0_0,100%_0,calc(100%-28px)_100%,0_100%)]"
    >
      <Score
        className="w-[224px] [clip-path:polygon(0_0,100%_0,calc(100%-28px)_100%,0_100%)]"
        run={run}
      />
      {run.endedAt ? (
        <div className="flex flex-1 flex-col justify-center pl-3">
          <span className="display text-[56px] leading-[54px]">
            {t.status.done}
          </span>
          <span className="truncate font-bold text-lead">{run.name}</span>
        </div>
      ) : (
        <ul className="m-0 grid flex-1 list-none grid-cols-5 gap-2 p-0 pt-2.5">
          {run.team.map((member) => (
            <BandMember
              isLast={isLast}
              key={member.championId}
              member={member}
            />
          ))}
          {Array.from({ length: TEAM - run.team.length }, (_, index) => (
            <li
              className="h-[62px] border-2 border-line border-dashed"
              // biome-ignore lint/suspicious/noArrayIndexKey: des places vides, toutes pareilles.
              key={index}
            />
          ))}
        </ul>
      )}
      <div className="flex w-[150px] shrink-0 flex-col gap-2 pt-2.5 pl-4">
        <span className="flex gap-1.5">
          <Graves count={GRAVES.bandeau} run={run} />
        </span>
        <span className="mt-auto flex items-center gap-1.5 pb-3 font-bold text-nav">
          <Skull aria-hidden size={20} />
          {run.fallen.length} {t.fallenCount(run.fallen.length)}
        </span>
      </div>
    </section>
  )
}

function ColumnMember({ member, isLast }: { member: Member; isLast: boolean }) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const { icon, text, className } = useStatus()(member, isLast)
  const { championId, loyalty, energy, rest } = member
  return (
    <li className="flex h-[84px] items-center gap-3 border-line border-t-2 px-4">
      <ChampionPortrait
        name={name(championId)}
        size={64}
        src={tile(championId)}
        state={portraitState(member)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center justify-between gap-2">
          <span className="display truncate text-[26px] leading-[28px]">
            {name(championId)}
          </span>
          {(isLast || rest > 0 || isInDanger(member)) && (
            <Note
              className={cn('shrink-0 whitespace-nowrap text-xs', className)}
              icon={icon}
              size={14}
            >
              {text}
            </Note>
          )}
        </span>
        {(
          [
            [Heart, t.loyalty, loyalty, MAX_LOYALTY, isLeaving(member)],
            [Zap, t.energy, energy, MAX_ENERGY, isLocking(member)],
          ] as const
        ).map(([Icon, label, value, max, danger]) => (
          <span className="flex items-center gap-2" key={label}>
            <Icon aria-hidden size={14} />
            <span className="flex-1">
              <Gauge
                compact
                danger={danger}
                label={label}
                max={max}
                suspended={isLast && max === MAX_ENERGY}
                text={t.gauge(label, value, max)}
                value={value}
              />
            </span>
          </span>
        ))}
      </div>
    </li>
  )
}

function Column({ run }: { run: RunCard }) {
  const { t } = useLanguage()
  const list = useReorder<HTMLUListElement>()
  const isLast = aliveCount(run) === 1
  const more = run.fallen.length - GRAVES.colonne
  return (
    <section
      aria-label={run.name}
      className="flex w-[360px] flex-col bg-ground text-ink"
    >
      <div className="flex h-24 items-center">
        <Score
          className="h-full w-[214px] [clip-path:polygon(0_0,100%_0,calc(100%-20px)_100%,0_100%)]"
          run={run}
        />
        <span className="display line-clamp-3 min-w-0 flex-1 break-words pr-3 pl-1 text-[26px] leading-[26px]">
          {run.name}
        </span>
      </div>
      {run.endedAt && (
        <span className="display border-line border-t-2 px-4 py-5 text-[48px] leading-[46px]">
          {t.status.done}
        </span>
      )}
      <ul className="m-0 list-none p-0" ref={list}>
        {run.team.map((member) => (
          <ColumnMember
            isLast={isLast}
            key={member.championId}
            member={member}
          />
        ))}
      </ul>
      {run.fallen.length > 0 && (
        <div className="flex h-[70px] items-center gap-2 border-line border-t-2 px-4">
          <Graves count={GRAVES.colonne} run={run} />
          {more > 0 && <span className="num ml-1 text-[26px]">+{more}</span>}
        </div>
      )}
    </section>
  )
}

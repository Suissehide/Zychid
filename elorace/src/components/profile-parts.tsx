import { Banner, EmptyState, Skeleton } from '@zychid/ui/feedback'
import { Bar } from '@zychid/ui/figures'
import { SectionTitle } from '@zychid/ui/layout'
import { cn } from '@zychid/ui/cn'
import { RankCrest } from '@zychid/ui/data'
import { useRankName } from '@zychid/ui/site/riot-account'
import { RefreshCw, TrendingUp } from 'lucide-react'
import type { ReactNode } from 'react'

import type { League, LolProfile, Reading, TftProfile } from '../api'
import { useLanguage } from '../i18n'
import { RankCurve } from './curve'
import { playedIn, RankText } from './profile-head'

const PLACEMENTS = 5
const WEEK = 7 * 24 * 60 * 60 * 1000

/** Les nombres du profil : le KDA à deux décimales, l'or et les dégâts en milliers. */
export function useNumbers() {
  const { locale } = useLanguage()
  const ratio = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  const short = new Intl.NumberFormat(locale, {
    notation: 'compact',
    maximumFractionDigits: 1,
  })
  return {
    ratio: (value: number) => ratio.format(value),
    short: (value: number) => short.format(value),
  }
}

export const Block = ({
  title,
  aside,
  className,
  children,
}: {
  title: string
  aside?: ReactNode
  className?: string
  children: ReactNode
}) => (
  <section className={cn('flex min-w-0 flex-col gap-3.5', className)}>
    <SectionTitle aside={aside}>{title}</SectionTitle>
    {children}
  </section>
)

/** Une habitude : une image, un nom, son nombre de parties et son winrate. */
export function Habit({
  image,
  name,
  games,
  extra,
  part,
}: {
  image?: ReactNode
  name: string
  games: string
  extra?: ReactNode
  part: number
}) {
  const { percent } = useLanguage()
  return (
    <li className="flex items-center gap-3">
      {image}
      <span
        className={cn(
          'flex min-w-0 shrink-0',
          image ? 'w-24 flex-col' : 'w-36 justify-between gap-2 pr-2',
        )}
      >
        <span className="truncate font-bold text-nav">{name}</span>
        <span className="whitespace-nowrap font-semibold text-muted text-xs">
          {games}
        </span>
      </span>
      {extra}
      <Bar className="bg-win" part={part} />
      <span className="num w-14 text-right text-[24px] leading-[26px]">
        {percent(part)}
      </span>
    </li>
  )
}

export const Habits = ({ children }: { children: ReactNode }) => (
  <ul className="m-0 flex list-none flex-col gap-3 p-0">{children}</ul>
)

/** Une file classée : son rang, son bilan et le plus haut atteint. */
export function LeagueCard({
  label,
  league,
  best,
  placements,
}: {
  label: string
  league: League
  best?: Reading | null
  /** Parties de placement déjà jouées. */
  placements: number
}) {
  const { t, percent } = useLanguage()
  const rankName = useRankName()
  const played = playedIn(league)
  const done = Math.min(placements, PLACEMENTS - 1)
  return (
    <div className="flex flex-col gap-3 bg-surface p-5">
      <span className="font-semibold text-muted text-sm">{label}</span>
      <span className="flex items-center gap-4">
        <RankCrest size={60} tier={league.tier} />
        <RankText rank={league} size="lg" />
      </span>
      {league.tier && played > 0 && (
        <>
          <span className="font-semibold text-sm">
            {t.profile.record(league.wins, league.losses)}
          </span>
          <span className="flex items-center gap-3.5">
            <Bar className="bg-win" part={league.wins / played} />
            <span className="num text-[24px] leading-[26px]">
              {percent(league.wins / played)}
            </span>
          </span>
        </>
      )}
      {!league.tier &&
        (done > 0 ? (
          <Placements done={done} />
        ) : (
          <span className="font-semibold text-muted text-sm">
            {t.profile.nothing}
          </span>
        ))}
      {best && (
        <span className="text-muted text-sm">
          {t.profile.best(
            `${rankName(best)}, ${t.lp(best.leaguePoints ?? 0)}`,
          )}
        </span>
      )}
    </div>
  )
}

function Placements({ done }: { done: number }) {
  const { t } = useLanguage()
  return (
    <>
      <span className="font-semibold text-muted text-sm">
        {t.player.placements(done)}
      </span>
      <span aria-hidden className="flex gap-1">
        {Array.from({ length: PLACEMENTS }, (_, index) => index).map(
          (index) => (
            <span
              className={cn('h-3 flex-1', index < done ? 'bg-ink' : 'bg-line')}
              key={index}
            />
          ),
        )}
      </span>
    </>
  )
}

/** Sa courbe depuis le premier relevé du site : Riot ne donne pas les anciens rangs. */
export function ProfileCurve({
  curve,
  name,
}: {
  curve: Reading[]
  name: string
}) {
  const { t } = useLanguage()
  const [first] = curve
  const to = Date.now()
  const icon = <TrendingUp size={40} />
  if (!first) {
    return (
      <EmptyState
        icon={icon}
        text={t.profile.noCurveText}
        title={t.profile.noCurve}
      />
    )
  }
  if (curve.length < 2) {
    return (
      <EmptyState
        icon={icon}
        text={t.profile.newCurveText}
        title={t.profile.newCurve}
      />
    )
  }
  return (
    <RankCurve
      from={Math.min(first.at, to - WEEK)}
      meId="profil"
      players={[{ id: 'profil', displayName: name, alias: null, curve }]}
      to={to}
    />
  )
}

/** Où en est la lecture chez Riot, au-dessus des stats. */
export function ReadingState({ profile }: { profile: LolProfile | TftProfile }) {
  const { t, dateTime } = useLanguage()
  const { readAt, readFailed, reading } = profile
  if (readFailed) {
    return (
      <Banner title={t.challenge.down} tone="error">
        {readAt
          ? t.profile.downText(dateTime(readAt))
          : t.challenge.downNever}
      </Banner>
    )
  }
  // Une relecture se voit sur le bouton : seule la première prend du temps.
  if (readAt || !reading) {
    return null
  }
  const { done, total } = reading
  return (
    <div className="flex flex-col gap-3.5" role="status">
      <span className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-bold text-nav">
          <RefreshCw aria-hidden className="animate-spin" size={18} />
          {t.profile.reading}
        </span>
        {total > 0 && (
          <span className="num text-[26px] leading-7">
            <span className="sr-only">{t.profile.readingOf(done, total)}</span>
            <span aria-hidden>
              {done} / {total}
            </span>
          </span>
        )}
      </span>
      <span aria-hidden className="flex">
        <Bar className="bg-ink" part={total ? done / total : 0} />
      </span>
      <span className="text-muted">{t.profile.readingText}</span>
    </div>
  )
}

export const Bones = () => (
  <div className="flex flex-col gap-3">
    <Skeleton className="h-[84px]" />
    <Skeleton className="h-[84px]" />
    <Skeleton className="h-[84px]" />
  </div>
)

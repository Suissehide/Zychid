import { Button } from '@zychid/ui/button'
import { cn } from '@zychid/ui/cn'
import { ChevronDown, ExternalLink, Eye, Radio, VideoOff } from 'lucide-react'
import { type ComponentProps, useState } from 'react'

import type { Live, Row } from '../api'
import { useLanguage } from '../i18n'
import { Portrait } from './ranking'

/** Au-delà, les autres lives attendent un clic. */
const FIRST = 3
const MINUTE = 60_000

type OnAir<R extends Row = Row> = R & { live: Live }
export const livesOf = <R extends Row>(rows: R[]) =>
  rows.filter((row): row is OnAir<R> => row.live !== null)

const Pulse = ({ size }: { size: number }) => (
  <Radio aria-hidden className="live-pulse shrink-0" size={size} />
)

/** « En live », ou « Live » là où la place manque. */
export function LiveTag({
  isShort,
  className,
}: {
  isShort?: boolean
  className?: string
}) {
  const { t } = useLanguage()
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center whitespace-nowrap bg-twitch font-bold font-sans text-on-twitch',
        isShort
          ? 'live-short h-5 gap-x-1 px-1.5 text-xs'
          : 'h-7 gap-1.5 px-2.5 text-sm',
        className,
      )}
    >
      <Pulse size={isShort ? 14 : 16} />
      {isShort ? (
        <>
          <span aria-hidden>{t.live.short}</span>
          <span className="sr-only">{t.live.onTwitch}</span>
        </>
      ) : (
        t.live.tag
      )}
    </span>
  )
}

/** Un lien vers la chaîne, dans un nouvel onglet. */
export const TwitchLink = ({
  login,
  ...props
}: ComponentProps<'a'> & { login: string }) => (
  <a
    href={`https://www.twitch.tv/${login}`}
    rel="noreferrer"
    target="_blank"
    {...props}
  />
)

/** Sur l'image du rival, dans le duel. */
export function DuelLive({ row }: { row: OnAir }) {
  const { t } = useLanguage()
  return (
    <TwitchLink
      className="duel-live inline-flex h-12 items-center gap-2.5 bg-twitch px-4 font-bold text-nav text-on-twitch no-underline hover:bg-twitch-hover"
      login={row.live.login}
    >
      <Pulse size={18} />
      {t.live.isLive(row.displayName)}
      <ExternalLink aria-label={t.live.opens} size={16} />
    </TwitchLink>
  )
}

function Viewers({ count, className }: { count: number; className?: string }) {
  const { t, locale } = useLanguage()
  return (
    <span
      className={cn('inline-flex shrink-0 items-center gap-1.5', className)}
    >
      <Eye aria-hidden size={16} />
      {new Intl.NumberFormat(locale).format(count)}
      <span className="sr-only">{t.live.viewers(count)}</span>
    </span>
  )
}

/** Qui stream en ce moment, sous le classement. */
export function LiveBlock({ rows }: { rows: Row[] }) {
  const { t } = useLanguage()
  const [all, setAll] = useState(false)
  const lives = livesOf(rows)
  if (lives.length === 0) {
    return null
  }
  const hidden = lives.length - FIRST
  return (
    <section
      aria-label={t.live.tag}
      className="flex flex-col gap-4 bg-surface p-3"
    >
      <div className="flex items-center gap-2.5 font-bold text-nav">
        <LiveTag />
        {t.players(lives.length)}
        <span className="ml-auto font-semibold text-muted text-sm">
          {t.live.opensTwitch}
        </span>
      </div>
      <ul className="m-0 flex list-none flex-col gap-5 p-0">
        {(all ? lives : lives.slice(0, FIRST)).map((row) => (
          <li className="flex items-center gap-3" key={row.id}>
            <Portrait row={row} size={44} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-2.5">
                <span className="truncate font-bold text-nav">
                  {row.displayName}
                </span>
                <Viewers
                  className="font-semibold text-muted text-sm"
                  count={row.live.viewers}
                />
              </span>
              <span className="truncate text-muted text-sm">
                {row.live.title || t.live.noTitle}
              </span>
            </span>
            <TwitchLink
              aria-label={t.live.watchOf(row.displayName)}
              className="grid size-12 shrink-0 place-items-center bg-twitch text-on-twitch hover:bg-twitch-hover"
              login={row.live.login}
            >
              <ExternalLink aria-hidden size={20} />
            </TwitchLink>
          </li>
        ))}
      </ul>
      {hidden > 0 && !all && (
        <Button
          className="-ml-4 self-start"
          onClick={() => setAll(true)}
          size="sm"
          variant="ghost"
        >
          {t.live.more(hidden)}
          <ChevronDown aria-hidden />
        </Button>
      )}
    </section>
  )
}

/** Le live en détail, dans la fiche du joueur. */
export const LiveCard = ({ row }: { row: Row }) =>
  livesOf([row]).map((one) => <OneLive key={one.id} row={one} />)

function OneLive({ row }: { row: OnAir }) {
  const { t, locale } = useLanguage()
  const [failed, setFailed] = useState<string>()
  const { login, title, viewers, startedAt, thumbnail } = row.live
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(startedAt).getTime()) / MINUTE),
  )
  return (
    <section aria-label={t.live.tag} className="flex flex-col bg-ground">
      <div className="relative aspect-video overflow-hidden bg-line">
        {thumbnail && failed !== thumbnail ? (
          <img
            alt=""
            className="size-full object-cover"
            onError={() => setFailed(thumbnail)}
            src={thumbnail}
          />
        ) : (
          <span className="flex size-full flex-col items-center justify-center gap-2 font-semibold text-muted text-sm">
            <VideoOff aria-hidden size={32} />
            {t.live.noImage}
          </span>
        )}
        <LiveTag className="absolute top-3 left-3" />
        <Viewers
          className="absolute bottom-3 left-3 bg-ground px-2 py-1 font-bold text-sm"
          count={viewers}
        />
      </div>
      <div className="flex flex-col gap-3.5 p-4">
        <span className="font-bold text-lead">{row.displayName}</span>
        <p
          className={cn(
            'wrap-anywhere m-0 line-clamp-2 text-nav',
            !title && 'text-muted',
          )}
        >
          {title || t.live.noTitle}
        </p>
        <span className="flex flex-wrap gap-x-4 gap-y-1 font-semibold text-muted text-sm">
          <span>
            {new Intl.NumberFormat(locale).format(viewers)}{' '}
            {t.live.viewers(viewers)}
          </span>
          <span>{t.live.since(Math.floor(minutes / 60), minutes % 60)}</span>
          <span>{t.live.channel(login)}</span>
        </span>
        <Button asChild block variant="twitch">
          <TwitchLink login={login}>
            {t.live.watch}
            <ExternalLink aria-hidden />
          </TwitchLink>
        </Button>
        <span className="font-semibold text-muted text-xs">{t.live.opens}</span>
      </div>
    </section>
  )
}

/** Au bas d'une carte de défi : un seul live mène à sa chaîne. */
export function LiveLine({ rows }: { rows: Row[] }) {
  const { t, locale } = useLanguage()
  const lives = livesOf(rows)
  const [first] = lives
  if (!first) {
    return null
  }
  const names = new Intl.ListFormat(locale).format(
    lives.map(({ displayName }) => displayName),
  )
  const line =
    'mt-auto flex min-h-11 items-center gap-2.5 border-line border-t-2 pt-3 font-bold text-nav'
  return lives.length > 1 ? (
    <span className={line}>
      <LiveTag isShort />
      <span className="line-clamp-2 min-w-0">{t.live.areLive(names)}</span>
    </span>
  ) : (
    <TwitchLink
      className={cn(line, 'relative z-10 text-ink no-underline')}
      login={first.live.login}
    >
      <LiveTag isShort />
      <span className="min-w-0 truncate">{t.live.isLive(names)}</span>
      <ExternalLink
        aria-label={t.live.opens}
        className="ml-auto shrink-0"
        size={18}
      />
    </TwitchLink>
  )
}

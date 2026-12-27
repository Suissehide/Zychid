import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Versus } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Note, RankCrest } from '@zychid/ui/data'
import { toast } from '@zychid/ui/feedback'
import { api, refresh, useMe } from '@zychid/ui/site/api'
import { HEROES, useChampions } from '@zychid/ui/site/champions'
import { RefreshButton } from '@zychid/ui/site/refresh'
import { regionName } from '@zychid/ui/site/regions'
import { useRankName } from '@zychid/ui/site/riot-account'
import { Check, Eye, EyeOff, Lock, Plus } from 'lucide-react'
import type { CSSProperties } from 'react'

import {
  type GameId,
  type League,
  type PlayerPage,
  type ProfileAccount,
  queries,
  type Rank,
} from '../api'
import { useLanguage } from '../i18n'
import { championsOf } from '../profile'
import { unitsOf } from '../tft'
import { useFaces } from './faces'
import { GAMES } from './game-tag'

export type ProfileGameId = GameId | 'valorant'
export type ProfileTab = 'champions' | 'parties'
export interface ProfileSearch {
  compte?: string
  /** LoL sans rien dans l'adresse. */
  jeu?: 'tft' | 'valorant'
  onglet?: ProfileTab
}

export const riotIdOf = ({
  gameName,
  tagLine,
}: Pick<ProfileAccount, 'gameName' | 'tagLine'>) => `${gameName}#${tagLine}`

/** Les stats d'un compte sur un jeu ; Valorant n'en a pas encore. */
export function useProfile(accountId: string, game: ProfileGameId) {
  const lol = useQuery({
    ...queries.lolProfile(accountId),
    enabled: game === 'lol',
  })
  const tft = useQuery({
    ...queries.tftProfile(accountId),
    enabled: game === 'tft',
  })
  return game === 'tft' ? tft : lol
}

/** Le grand panneau : le compte, son rang, et de quoi le relire. */
export function ProfileHead({
  page,
  account,
  game,
}: {
  page: PlayerPage
  account: ProfileAccount
  game: ProfileGameId
}) {
  const { t } = useLanguage()
  const riotId = riotIdOf(account)
  const longest = Math.max(...riotId.split(' ').map(({ length }) => length))
  return (
    <Versus
      className="items-start gap-3.5"
      height={330}
      imageHeight={190}
      tone="primary"
      width="49%"
      {...useCover(account.id, game)}
    >
      <div className="flex max-w-full flex-col gap-1">
        <span className="font-bold text-nav">
          {t.profile.of(page.player.displayName)}
        </span>
        <h1
          className="display wrap-anywhere m-0 text-[min(60px,calc((100cqw-40px)*2.1/var(--longest)))] leading-[0.96] lg:text-[min(92px,calc((51cqw-60px)*2.1/var(--longest)))]"
          style={{ '--longest': longest } as CSSProperties}
        >
          {riotId}
        </h1>
      </div>
      {game !== 'valorant' && <Standing account={account} game={game} />}
    </Versus>
  )
}

/** L'image du champion le plus joué, ou de l'unité la plus posée. */
function useCover(accountId: string, game: ProfileGameId) {
  const { art } = useChampions()
  const faces = useFaces(game === 'tft')
  const lol = useQuery({
    ...queries.lolProfile(accountId),
    enabled: game === 'lol',
  }).data
  const tft = useQuery({
    ...queries.tftProfile(accountId),
    enabled: game === 'tft',
  }).data
  const [unit] = unitsOf(tft?.games ?? [])
  if (game === 'tft' && unit) {
    const { id, games } = unit
    return faces.art({ champion: null, unit: { id, games, stars: 1 } })
  }
  const [champion] = championsOf(game === 'lol' ? (lol?.games ?? []) : [])
  return art(champion?.key ?? HEROES.garen)
}

function Standing({
  account,
  game,
}: {
  account: ProfileAccount
  game: GameId
}) {
  const { t, ago, errorText } = useLanguage()
  const me = useMe()
  const { data } = useProfile(account.id, game)
  const key = ['profiles', account.id, game]
  const reread = useMutation({
    mutationFn: () => api(`/${key.join('/')}/refresh`, 'POST'),
    onSuccess: () => refresh(...key),
    onError: (error) => toast(errorText(error), 'error'),
  })
  const league = data?.leagues?.main
  const rank = league ?? account.ranks[game]
  const played =
    game === 'lol' && league?.tier ? playedIn(league) : data?.games.length
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="flex items-center gap-3.5 bg-ground px-4 py-3 text-ink">
          <RankCrest size={44} tier={rank.tier} />
          <RankText
            rank={rank}
            size="lg"
            suffix={game === 'lol' ? t.profile.queues.solo : undefined}
          />
        </span>
        {played !== undefined && played > 0 && (
          <span className="font-bold text-nav">
            {t.profile.seasonGames(played)}
          </span>
        )}
      </div>
      <div className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2">
        {me && data && (
          <RefreshButton
            isReading={reread.isPending || Boolean(data.reading)}
            nextReadAt={data.nextReadAt}
            onClick={() => reread.mutate()}
          />
        )}
        {data && (
          <span className="font-semibold text-xs">
            {data.readAt
              ? t.challenge.upToDate(ago(data.readAt).toLowerCase())
              : t.challenge.never}
          </span>
        )}
      </div>
    </>
  )
}

export const playedIn = ({ wins, losses }: League) => wins + losses

export function RankText({
  rank,
  size = 'md',
  suffix,
}: {
  rank: Rank
  size?: 'md' | 'lg'
  suffix?: string
}) {
  const { t } = useLanguage()
  const rankName = useRankName()
  const lp = rank.tier ? t.lp(rank.leaguePoints ?? 0) : undefined
  return (
    <span className="flex min-w-0 flex-col">
      <span
        className={cn(
          'num',
          size === 'lg' ? 'text-[30px] leading-8' : 'text-[23px] leading-6',
        )}
      >
        {rankName(rank)}
      </span>
      {(lp || suffix) && (
        <span className="font-semibold text-muted text-sm">
          {[lp, suffix].filter(Boolean).join(', ')}
        </span>
      )}
    </span>
  )
}

/** Le jeu, puis le compte : chacun change toute la page. */
export function ProfileChoices({
  page,
  account,
  search,
}: {
  page: PlayerPage
  account: ProfileAccount
  search: ProfileSearch
}) {
  const { t } = useLanguage()
  const { player, isMe, hidden, accounts } = page
  const game = search.jeu ?? 'lol'
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-7">
      <nav
        aria-label={t.profile.games}
        className="grid shrink-0 grid-cols-3 gap-1.5 lg:flex lg:pt-3"
      >
        {([undefined, 'tft', 'valorant'] as const).map((jeu) => (
          <Link
            activeOptions={{ explicitUndefined: true }}
            className="grid min-h-11 place-items-center bg-surface px-4 font-bold text-ink text-nav no-underline hover:bg-raised aria-[current]:bg-ink aria-[current]:text-ground"
            key={jeu ?? 'lol'}
            params={{ playerId: player.id }}
            replace
            resetScroll={false}
            search={{ ...search, jeu }}
            to="/joueurs/$playerId"
          >
            {jeu === 'valorant' ? 'Valorant' : GAMES[jeu ?? 'lol']}
          </Link>
        ))}
      </nav>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <nav
          aria-label={t.profile.accounts}
          className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:gap-3"
        >
          {accounts.map((one) => (
            <AccountCard
              account={one}
              isCurrent={one === account}
              key={one.id}
              playerId={player.id}
              rank={game === 'valorant' ? undefined : one.ranks[game]}
              search={search}
            />
          ))}
          {isMe && (
            <div className="flex flex-col items-start justify-center">
              <Button asChild size="sm" variant="ghost">
                <Link search={{ retour: `/joueurs/${player.id}` }} to="/lier">
                  <Plus aria-hidden />
                  {t.profile.addAccount}
                </Link>
              </Button>
              <HideButton account={account} playerId={player.id} />
            </div>
          )}
        </nav>
        {hidden > 0 && <HiddenNote page={page} />}
      </div>
    </div>
  )
}

export function HiddenNote({ page }: { page: PlayerPage }) {
  const { t } = useLanguage()
  return (
    <div className="flex flex-col gap-0.5 text-muted text-sm">
      <Note icon={Lock}>{t.profile.hidden(page.hidden)}</Note>
      {t.profile.hiddenText(page.player.displayName)}
    </div>
  )
}

function AccountCard({
  account,
  playerId,
  isCurrent,
  rank,
  search,
}: {
  account: ProfileAccount
  playerId: string
  isCurrent: boolean
  rank?: Rank
  search: ProfileSearch
}) {
  const { t, locale } = useLanguage()
  return (
    <Link
      aria-current={isCurrent ? 'true' : undefined}
      className={cn(
        'flex min-h-[70px] items-center gap-3 px-3.5 py-2 text-ink no-underline lg:w-[380px]',
        isCurrent
          ? 'border-3 border-primary bg-raised'
          : 'border border-muted bg-surface hover:bg-raised',
      )}
      params={{ playerId }}
      replace
      resetScroll={false}
      search={{ ...search, compte: account.id }}
      to="/joueurs/$playerId"
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-2 font-bold text-nav">
          <span className="truncate">{riotIdOf(account)}</span>
          {isCurrent && (
            <Check aria-hidden className="text-primary" size={20} />
          )}
        </span>
        <span className="truncate font-semibold text-muted text-xs">
          {regionName(account.region, locale)}
        </span>
        {account.isHidden && (
          <Note className="text-muted text-xs" icon={Lock} size={14}>
            {t.profile.isHidden}
          </Note>
        )}
      </span>
      {rank && (
        <span className="flex shrink-0 items-center gap-3">
          <RankCrest size={32} tier={rank.tier} />
          <RankText rank={rank} />
        </span>
      )}
    </Link>
  )
}

/** Mon choix de montrer ou non le compte ouvert. */
function HideButton({
  account: { id, isHidden },
  playerId,
}: {
  account: ProfileAccount
  playerId: string
}) {
  const { t, errorText } = useLanguage()
  const toggle = useMutation({
    mutationFn: () => api(`/profiles/${id}`, 'PATCH', { isHidden: !isHidden }),
    onSuccess: async () => {
      await refresh('players', playerId)
      toast(isHidden ? t.profile.showDone : t.profile.hideDone)
    },
    onError: (error) => toast(errorText(error), 'error'),
  })
  const Icon = isHidden ? Eye : EyeOff
  return (
    <button
      className="flex min-h-11 items-center gap-2 border-0 bg-transparent px-4 font-semibold text-muted text-sm hover:text-ink lg:min-h-7"
      disabled={toggle.isPending}
      onClick={() => toggle.mutate()}
      type="button"
    >
      <Icon aria-hidden size={18} />
      {isHidden ? t.profile.show : t.profile.hide}
    </button>
  )
}

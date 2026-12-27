import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { EmptyState } from '@zychid/ui/feedback'
import { PageTitle, tabLink } from '@zychid/ui/layout'
import { TabList } from '@zychid/ui/motion'
import { refresh } from '@zychid/ui/site/api'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import { Clock, Gamepad2, Plus } from 'lucide-react'
import { useEffect } from 'react'

import { type PlayerPage, type ProfileAccount, queries } from '../api'
import {
  HiddenNote,
  ProfileChoices,
  ProfileHead,
  type ProfileSearch,
  riotIdOf,
} from '../components/profile-head'
import {
  LolChampions,
  LolGames,
  LolSummary,
} from '../components/profile-lol'
import { Bones, ReadingState } from '../components/profile-parts'
import { TftGames, TftSummary, TftUsed } from '../components/profile-tft'
import { useLanguage } from '../i18n'

const TABS = [undefined, 'champions', 'parties'] as const

/** Les stats d'un joueur, un compte Riot et un jeu à la fois. */
export function ProfilePage({
  id,
  search,
}: {
  id: string
  search: ProfileSearch
}) {
  const { t } = useLanguage()
  const { data: page, error } = useQuery(queries.player(id))
  const account =
    page?.accounts.find((one) => one.id === search.compte) ?? page?.accounts[0]
  useTitle(account ? riotIdOf(account) : page?.player.displayName)
  if (error) {
    return <Problem error={error} />
  }
  if (!page) {
    return <Loading />
  }
  if (!account) {
    return <NoAccount page={page} />
  }
  const game = search.jeu ?? 'lol'
  return (
    <>
      <ProfileHead account={account} game={game} page={page} />
      <Page className="gap-7 pt-6 lg:gap-8">
        <ProfileChoices account={account} page={page} search={search} />
        {game === 'valorant' ? (
          <EmptyState
            icon={<Clock size={40} />}
            text={t.form.valorant}
            title={t.form.soon}
          />
        ) : (
          <>
            <TabList
              className="gap-6"
              current={TABS.indexOf(search.onglet)}
              label={t.profile.tabsLabel}
            >
              {TABS.map((onglet) => (
                <Link
                  aria-current={onglet === search.onglet ? 'page' : undefined}
                  className={tabLink(onglet === search.onglet)}
                  key={onglet ?? 'resume'}
                  params={{ playerId: id }}
                  replace
                  resetScroll={false}
                  search={{ ...search, onglet }}
                  to="/joueurs/$playerId"
                >
                  {onglet === 'champions' && game === 'tft'
                    ? t.profile.tftUsed
                    : t.profile.tabs[
                        onglet === 'parties' ? 'games' : (onglet ?? 'summary')
                      ]}
                </Link>
              ))}
            </TabList>
            {/* Une clé par compte : les filtres repartent de zéro. */}
            {game === 'tft' ? (
              <Tft account={account} key={account.id} page={page} {...search} />
            ) : (
              <Lol account={account} key={account.id} page={page} {...search} />
            )}
          </>
        )}
      </Page>
    </>
  )
}

interface Shown extends ProfileSearch {
  page: PlayerPage
  account: ProfileAccount
}

/** Les rangs des cartes du haut changent quand une lecture se termine. */
function useFreshRanks(playerId: string, readAt?: string | null) {
  useEffect(() => {
    if (readAt) {
      refresh('players', playerId)
    }
  }, [playerId, readAt])
}

function Lol({ page: { player }, account, onglet }: Shown) {
  const { data, error } = useQuery(queries.lolProfile(account.id))
  useFreshRanks(player.id, data?.readAt)
  if (error) {
    return <Failed error={error} />
  }
  if (!data) {
    return <Bones />
  }
  return (
    <>
      <ReadingState profile={data} />
      {!onglet && (
        <LolSummary
          accountId={account.id}
          name={player.displayName}
          profile={data}
        />
      )}
      {onglet === 'champions' && <LolChampions profile={data} />}
      {onglet === 'parties' && (
        <LolGames accountId={account.id} profile={data} />
      )}
    </>
  )
}

function Tft({ page: { player }, account, onglet }: Shown) {
  const { data, error } = useQuery(queries.tftProfile(account.id))
  useFreshRanks(player.id, data?.readAt)
  if (error) {
    return <Failed error={error} />
  }
  if (!data) {
    return <Bones />
  }
  return (
    <>
      <ReadingState profile={data} />
      {!onglet && <TftSummary name={player.displayName} profile={data} />}
      {onglet === 'champions' && <TftUsed games={data.games} />}
      {onglet === 'parties' && <TftGames games={data.games} />}
    </>
  )
}

function Failed({ error }: { error: unknown }) {
  const { t, errorText } = useLanguage()
  return (
    <EmptyState text={errorText(error)} title={t.problems.broken}>
      <Button onClick={() => refresh('profiles')} variant="secondary">
        {t.retry}
      </Button>
    </EmptyState>
  )
}

/** Un joueur sans compte Riot, ou qui les cache tous. */
function NoAccount({ page }: { page: PlayerPage }) {
  const { t } = useLanguage()
  const { player, isMe, hidden } = page
  return (
    <Page>
      <PageTitle>{player.displayName}</PageTitle>
      {hidden > 0 ? (
        <HiddenNote page={page} />
      ) : (
        <EmptyState
          icon={<Gamepad2 size={40} />}
          text={
            isMe
              ? t.profile.noAccountMine
              : t.profile.noAccountText(player.displayName)
          }
          title={t.profile.noAccount}
        >
          {isMe && (
            <Button asChild>
              <Link search={{ retour: `/joueurs/${player.id}` }} to="/lier">
                <Plus aria-hidden />
                {t.profile.addAccount}
              </Link>
            </Button>
          )}
        </EmptyState>
      )}
    </Page>
  )
}

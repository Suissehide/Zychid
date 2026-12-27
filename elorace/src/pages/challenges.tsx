import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Dialog, EmptyState } from '@zychid/ui/feedback'
import { TextField } from '@zychid/ui/field'
import { PageTitle, tabLink } from '@zychid/ui/layout'
import { TabList } from '@zychid/ui/motion'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import { Link2, Plus } from 'lucide-react'
import { type FormEvent, useState } from 'react'

import { type Card, type GameId, queries } from '../api'
import { type Status, statusOf } from '../challenge'
import { CardGrid } from '../components/cards'
import { GAMES, GameTag } from '../components/game-tag'
import { Invitations } from '../components/invitations'
import { useNow } from '../components/time'
import { useLanguage } from '../i18n'

export type ListTab = 'a-venir' | 'termines' | 'favoris'

const TABS = [
  [undefined, 'active'],
  ['a-venir', 'upcoming'],
  ['termines', 'done'],
  ['favoris', 'favourites'],
] as const

const inTab = (key: Status | 'favourites', now: number) => (card: Card) =>
  key === 'favourites'
    ? card.isFavourite
    : (card.isIn || card.isOwner) && statusOf(card, now) === key

function CreateButton({ label }: { label: string }) {
  return (
    <Button asChild>
      <Link to="/creer">
        <Plus aria-hidden />
        {label}
      </Link>
    </Button>
  )
}

/** Un bouton par jeu, seulement si mes défis en couvrent plusieurs. */
function GameFilter({
  games,
  value,
  onglet,
}: {
  games: GameId[]
  value?: GameId
  onglet?: ListTab
}) {
  const { t } = useLanguage()
  return (
    <nav
      aria-label={t.list.games}
      className="-mt-4 flex items-center gap-2 font-semibold text-muted text-sm"
    >
      {t.list.games}
      {[undefined, ...games].map((game) => (
        <Link
          aria-current={game === value ? 'true' : undefined}
          className="grid min-h-11 place-items-center px-3 font-bold text-muted no-underline hover:text-ink aria-[current]:bg-ink aria-[current]:text-ground"
          key={game ?? 'tous'}
          replace
          resetScroll={false}
          search={{ onglet, jeu: game }}
          to="/defis"
        >
          {game ? <GameTag game={game} /> : t.list.allGames}
        </Link>
      ))}
    </nav>
  )
}

export function ChallengesPage({
  onglet,
  jeu,
}: {
  onglet?: ListTab
  jeu?: GameId
}) {
  const { t } = useLanguage()
  const now = useNow()
  const { data, error } = useQuery(queries.challenges)
  useTitle(t.list.title)
  if (error) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  const current = TABS.find(([value]) => value === onglet)?.[1] ?? 'active'
  const games = (Object.keys(GAMES) as GameId[]).filter((game) =>
    data.some((card) => card.game === game),
  )
  // Un seul jeu : pas de filtre, même demandé par l'adresse.
  const filter = games.length > 1 ? jeu : undefined
  const inCurrent = data.filter(inTab(current, now))
  const shown = inCurrent.filter(({ game }) => !filter || game === filter)
  const [title, text, action] = t.list.empty[current]
  return (
    <Page>
      <Invitations />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <PageTitle>{t.list.title}</PageTitle>
        {data.length > 0 && <CreateButton label={t.nav.create} />}
      </div>
      <TabList
        className="-mx-5 gap-6 overflow-x-auto px-5 lg:mx-0 lg:px-0"
        current={TABS.findIndex(([, key]) => key === current)}
        label={t.list.title}
      >
        {TABS.map(([value, key]) => {
          const count = data.filter(inTab(key, now)).length
          return (
            <Link
              aria-current={key === current ? 'page' : undefined}
              className={tabLink(key === current)}
              key={key}
              replace
              resetScroll={false}
              search={{ onglet: value, jeu: filter }}
              to="/defis"
            >
              {t.list.tabs[key]}
              {count > 0 && <span className="num text-[20px]">{count}</span>}
            </Link>
          )
        })}
      </TabList>
      {games.length > 1 && (
        <GameFilter games={games} onglet={onglet} value={filter} />
      )}
      {data.length === 0 && <NoChallenge />}
      {data.length > 0 && shown.length > 0 && (
        <CardGrid cards={shown} className="xl:grid-cols-3" />
      )}
      {filter && shown.length === 0 && inCurrent.length > 0 && (
        <EmptyState
          text={t.list.nothingText}
          title={t.list.nothingOn(GAMES[filter])}
        >
          <Button asChild variant="secondary">
            <Link search={{ onglet }} to="/defis">
              {t.list.seeAll}
            </Link>
          </Button>
        </EmptyState>
      )}
      {data.length > 0 && inCurrent.length === 0 && (
        <EmptyState text={text} title={title}>
          {current === 'active' || current === 'upcoming' ? (
            <CreateButton label={action} />
          ) : (
            <Button asChild variant="secondary">
              <Link search={{}} to="/defis">
                {action}
              </Link>
            </Button>
          )}
        </EmptyState>
      )}
    </Page>
  )
}

/** La ligne de départ, un damier de deux rangs. */
const Checkers = () => (
  <span
    aria-hidden
    className="block h-14 lg:h-[132px]"
    style={{
      background:
        'repeating-conic-gradient(var(--color-ink) 0 25%, var(--color-raised) 0 50%) 0 0 / 10% 100%',
    }}
  />
)

function NoChallenge() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [link, setLink] = useState('')
  const [isWrong, setIsWrong] = useState(false)
  const open = (event: FormEvent) => {
    event.preventDefault()
    const code = /(?:^|\/i\/)([\w-]+)\/?$/.exec(link.trim())?.[1]
    if (code) {
      navigate({ to: '/i/$code', params: { code } })
    } else {
      setIsWrong(true)
    }
  }
  return (
    <section className="flex flex-col items-start gap-4">
      <div className="w-full">
        <Checkers />
      </div>
      <h2 className="display m-0 mt-3 text-[48px] leading-[46px] lg:text-[64px] lg:leading-[64px]">
        {t.list.none}
      </h2>
      <p className="m-0 text-lead">{t.list.noneText}</p>
      <div className="flex flex-wrap gap-3">
        <CreateButton label={t.nav.create} />
        <Button onClick={() => setIsOpen(true)} variant="secondary">
          <Link2 aria-hidden />
          {t.list.haveLink}
        </Button>
      </div>
      <Dialog
        close={t.close}
        onClose={() => setIsOpen(false)}
        open={isOpen}
        title={t.list.haveLink}
      >
        <form className="flex flex-col gap-4" noValidate onSubmit={open}>
          <TextField
            autoComplete="off"
            error={isWrong && t.list.pasteError}
            label={t.list.paste}
            onChange={(event) => {
              setLink(event.target.value)
              setIsWrong(false)
            }}
            value={link}
          />
          <Button type="submit">{t.list.open}</Button>
        </form>
      </Dialog>
    </section>
  )
}

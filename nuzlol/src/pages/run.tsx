import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionImage, ChampionPortrait, Versus } from '@zychid/ui/champion'
import { KeyFigure, Note } from '@zychid/ui/data'
import { EmptyBox, toast } from '@zychid/ui/feedback'
import { PageTitle, SectionTitle } from '@zychid/ui/layout'
import { api, queryClient, useMe } from '@zychid/ui/site/api'
import { useChampions } from '@zychid/ui/site/champions'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import {
  ArrowRight,
  ChartColumn,
  CircleCheck,
  Dices,
  Download,
  RefreshCw,
  Share2,
  TriangleAlert,
} from 'lucide-react'
import type { ReactNode } from 'react'

import { queries, type Run } from '../api'
import { GameCard, History, SpinCard } from '../components/games'
import { Figures, StatusTag } from '../components/runs'
import { Stats } from '../components/stats'
import { Storage } from '../components/storage'
import {
  aliveCount,
  Grave,
  HeroPanel,
  lasted,
  nextUp,
  StartPanel,
  Team,
} from '../components/team'
import { useLanguage } from '../i18n'
import { saveShareImage, useShareImage } from '../shareImage'

export type RunTab = 'stats' | 'stockage'

export function RunPage({
  id,
  onglet,
  champion,
}: {
  id: string
  onglet?: RunTab
  /** Déjà choisi pour un échange, en sortant de la roulette. */
  champion?: number
}) {
  const { data, error } = useQuery(queries.run(id))
  if (error && !data) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  if (data.endedAt && !onglet) {
    return <FinishedRun run={data} />
  }
  return <OngoingRun champion={champion} run={data} tab={onglet} />
}

const isAbort = (error: unknown) =>
  error instanceof DOMException && error.name === 'AbortError'

function useShare(run: Run) {
  const { t } = useLanguage()
  return async () => {
    const url = `${location.origin}/runs/${run.id}`
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: run.name, url })
        return
      }
      await navigator.clipboard.writeText(url)
      toast(t.run.shared)
    } catch (error) {
      if (!isAbort(error)) {
        toast(t.copy.failed, 'error')
      }
    }
  }
}

function Freshness({ run }: { run: Run }) {
  const { t, ago, time, errorText } = useLanguage()
  const refresh = useMutation({
    mutationFn: () => api<Run>(`/runs/${run.id}/refresh`, 'POST'),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['runs', run.id] }),
    onError: (error) => toast(errorText(error), 'error'),
  })
  const down = run.readAt ? t.run.down(time(run.readAt)) : t.run.downNever
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6">
      <div aria-live="polite">
        {run.readFailed ? (
          <Note className="text-loss" icon={TriangleAlert}>
            {down}
          </Note>
        ) : (
          <Note className="text-muted" icon={CircleCheck}>
            {run.readAt ? t.run.upToDate(ago(run.readAt)) : t.run.never}
          </Note>
        )}
      </div>
      {run.isMine && (
        <Button
          onClick={() => refresh.mutate()}
          pending={refresh.isPending && t.run.reading}
          size="sm"
          variant="ghost"
        >
          <RefreshCw aria-hidden />
          {t.run.refresh}
        </Button>
      )}
    </div>
  )
}

function OngoingRun({
  run,
  tab,
  champion,
}: {
  run: Run
  tab?: RunTab
  champion?: number
}) {
  const { t } = useLanguage()
  const me = useMe()
  const share = useShare(run)
  return (
    <Page className="gap-6 lg:gap-7">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex min-w-0 flex-col gap-3">
          <PageTitle>{run.name}</PageTitle>
          <div className="flex items-center justify-between gap-4 lg:justify-start">
            <span className="font-semibold text-muted text-nav">
              {t.runs.by(run.player.displayName)}
              {run.group && (
                <>
                  ,{' '}
                  <Link
                    className="text-ink underline"
                    params={{ groupId: run.group.id }}
                    to="/groupes/$groupId"
                  >
                    {run.group.name}
                  </Link>
                </>
              )}
            </span>
            <StatusTag run={run} />
          </div>
          {!run.endedAt && <Freshness run={run} />}
        </div>
        <div className="flex flex-col gap-4 lg:items-end">
          <div className="flex justify-between lg:gap-14">
            <Figures run={run} size="page" />
          </div>
          <Button onClick={share} variant="secondary">
            <Share2 aria-hidden />
            {t.run.share}
          </Button>
        </div>
      </header>

      <Tabs run={run} tab={tab} />
      {tab === undefined && <TeamTab run={run} />}
      {tab === 'stats' && <Stats run={run} />}
      {tab === 'stockage' && <Storage picked={champion} run={run} />}

      {!me && (
        <Button asChild className="lg:self-start">
          <Link search={{ retour: '/commencer' }} to="/connexion">
            {t.nav.start}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      )}
    </Page>
  )
}

const TAB =
  'flex min-h-12 items-center whitespace-nowrap border-b-4 px-0.5 font-bold text-nav no-underline'

function Tabs({ run, tab }: { run: Run; tab?: RunTab }) {
  const { t } = useLanguage()
  const tabs: [string, RunTab | undefined][] = [
    [t.tabs.team, undefined],
    [t.tabs.stats, 'stats'],
    ...(run.endedAt ? [] : [[t.tabs.storage, 'stockage'] as [string, RunTab]]),
  ]
  return (
    <nav
      aria-label={t.tabs.label}
      className="flex gap-6 border-line border-b-2 max-lg:justify-between"
    >
      {tabs.map(([label, value]) => (
        <Link
          aria-current={tab === value ? 'page' : undefined}
          className={`${TAB} ${tab === value ? 'border-primary text-ink' : 'border-transparent text-muted hover:text-ink'}`}
          key={label}
          params={{ runId: run.id }}
          replace
          resetScroll={false}
          search={{ onglet: value }}
          to="/runs/$runId"
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}

/** Une roulette à lancer passe avant l'annonce de la prochaine. */
function Chance({ run }: { run: Run }) {
  const { t } = useLanguage()
  const waiting = run.history.filter(
    ({ roulette }) => roulette?.candidates.length && !roulette.isSpun,
  )
  if (run.isMine && waiting.length > 0) {
    return waiting.map((game) => (
      <SpinCard game={game} key={game.matchId} runId={run.id} />
    ))
  }
  return run.roulette ? (
    <div className="flex items-center gap-3.5 bg-primary p-3.5 text-ground">
      <span className="grid size-12 shrink-0 place-items-center bg-ground text-primary">
        <Dices aria-hidden size={28} />
      </span>
      <span className="flex flex-col">
        <span className="display text-[28px] leading-7">
          {t.roulette.inPlay}
        </span>
        <span className="font-semibold text-sm">
          {run.captureOn === 'kills'
            ? t.roulette.inPlayKills
            : t.roulette.inPlayAssists}
        </span>
      </span>
    </div>
  ) : null
}

function Stored({ run }: { run: Run }) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle
        aside={
          <span className="font-bold text-muted text-sm">
            {t.storage.team(run.team.length)}
          </span>
        }
      >
        {t.storage.title}
      </SectionTitle>
      {run.storage.length > 0 ? (
        <>
          <ul className="m-0 grid list-none grid-cols-5 gap-2 p-0">
            {run.storage.map(({ championId }) => (
              <li className="flex min-w-0 flex-col gap-1" key={championId}>
                <ChampionImage
                  className="aspect-square w-full"
                  name={name(championId)}
                  src={tile(championId)}
                />
                <span className="truncate font-bold text-xs">
                  {name(championId)}
                </span>
              </li>
            ))}
          </ul>
          <span className="text-muted text-sm">{t.storage.pausedText}</span>
        </>
      ) : (
        <p className="m-0 border-2 border-line border-dashed p-4 text-muted text-nav">
          {run.team.length < 5 ? t.storage.free : t.storage.none}
        </p>
      )}
    </section>
  )
}

function TeamTab({ run }: { run: Run }) {
  const { t } = useLanguage()
  const last = run.history.find((game) => !game.remake)
  const hero = nextUp(run.team)
  const isLast = aliveCount(run) === 1
  const listed = last ? run.team.filter((member) => member !== hero) : run.team
  return (
    <>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,850px)_minmax(0,1fr)] lg:gap-12">
        <div className="max-lg:-mx-5">
          <h2 className="sr-only">{t.run.team}</h2>
          {last ? (
            <HeroPanel run={run} />
          ) : (
            <StartPanel
              championId={run.team[0]?.championId ?? 0}
              queues={run.queues}
            />
          )}
          <Team isLast={isLast} team={listed} />
          {isLast && (
            <p className="m-0 px-5 pt-4 font-semibold lg:px-0">
              {t.hero.lastText}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-9">
          <Chance run={run} />
          {last && (
            <section className="flex flex-col gap-4">
              <SectionTitle>{t.run.lastGame}</SectionTitle>
              <GameCard game={last} />
            </section>
          )}
          <Stored run={run} />
          <section className="flex flex-col gap-4">
            <SectionTitle>{t.grave.title}</SectionTitle>
            {run.fallen.length > 0 ? (
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {run.fallen.map((fallen) => (
                  <Grave
                    fallen={fallen}
                    history={run.history}
                    key={fallen.championId}
                  />
                ))}
              </ul>
            ) : (
              <EmptyBox text={t.grave.emptyText} title={t.grave.empty} />
            )}
          </section>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <SectionTitle>{t.run.games}</SectionTitle>
        {run.history.length > 0 ? (
          <History games={run.history} />
        ) : (
          <EmptyBox text={t.run.noGameText} title={t.run.noGame} />
        )}
      </section>

      {!run.history.length && (
        <Button asChild className="self-start" variant="secondary">
          <Link to="/regles">{t.run.rules}</Link>
        </Button>
      )}
    </>
  )
}

function Fact({
  image,
  label,
  value,
}: {
  image: ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3.5">
      {image}
      <span className="flex flex-col">
        <span className="font-semibold text-muted text-sm">{label}</span>
        <span className="font-bold">{value}</span>
      </span>
    </div>
  )
}

const mostPlayed = (run: Run) => {
  const counts = new Map<number, number>()
  for (const { championId, remake } of run.history) {
    if (!remake) {
      counts.set(championId, (counts.get(championId) ?? 0) + 1)
    }
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0]
}

function FinishedRun({ run }: { run: Run }) {
  const { t, errorText } = useLanguage()
  const { art, name, key, tile } = useChampions()
  const share = useShare(run)
  const last = run.fallen.at(-1)
  const played = mostPlayed(run)
  const [longest] = run.fallen
    .map((fallen) => ({
      id: fallen.championId,
      games: lasted(fallen, run.history),
    }))
    .sort((a, b) => b.games - a.games)
  const portrait = (id: number) => (
    <ChampionPortrait name={name(id)} size={56} src={tile(id)} />
  )
  const shareImage = useShareImage()
  const image = useMutation({
    mutationFn: () =>
      saveShareImage(
        shareImage({
          name: run.name,
          by: run.player.displayName,
          games: run.games,
          wins: run.wins,
          captures: run.captures,
          fallen: run.fallen.length,
          last: last && {
            name: name(last.championId),
            ...art(last.championId),
          },
        }),
      ),
    onError: (error) => toast(errorText(error), 'error'),
  })
  const actions = (
    <>
      <Button className="max-lg:w-full" onClick={share} variant="dark">
        <Share2 aria-hidden />
        {t.run.share}
      </Button>
      {run.history.length > 0 && (
        <Button asChild className="max-lg:w-full" variant="darkOutline">
          <Link
            params={{ runId: run.id }}
            search={{ onglet: 'stats' }}
            to="/runs/$runId"
          >
            <ChartColumn aria-hidden />
            {t.run.seeStats}
          </Link>
        </Button>
      )}
      {run.isMine && (
        <Button asChild className="max-lg:w-full" variant="darkOutline">
          <Link to="/commencer">
            <RefreshCw aria-hidden />
            {t.run.restart}
          </Link>
        </Button>
      )}
    </>
  )
  return (
    <>
      <div className="[&_.versus-image]:grayscale">
        <Versus
          height={520}
          {...(last && art(last.championId))}
          imageHeight={300}
          tone="muted"
          width="49%"
        >
          <span className="mb-3 font-bold text-lead lg:mb-4">
            {t.run.over(run.player.displayName)}
          </span>
          <h1 className="display m-0 break-words text-[clamp(72px,10.4cqw,132px)] leading-[0.93]">
            {t.run.bye(run.name)}
          </h1>
          {last && (
            <p className="mt-3 mb-4 font-semibold text-lead">
              {t.run.lastStanding(name(last.championId))}{' '}
              {t.epitaphs[key(last.championId)]}
            </p>
          )}
          <div className="mb-6 flex justify-between gap-6 lg:justify-start lg:gap-12">
            <KeyFigure label={t.games(run.games)} size="lg" value={run.games} />
            <KeyFigure label={t.wins(run.wins)} size="lg" value={run.wins} />
            <KeyFigure
              label={t.captures(run.captures)}
              size="lg"
              value={run.captures}
            />
          </div>
          <div className="flex flex-wrap gap-3">{actions}</div>
        </Versus>
      </div>
      <Page className="gap-11 pt-8 lg:pt-10">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {last && (
            <Fact
              image={portrait(last.championId)}
              label={t.run.lastFallen}
              value={t.run.atGame(name(last.championId), last.game)}
            />
          )}
          {played !== undefined && (
            <Fact
              image={portrait(played)}
              label={t.run.mostPlayed}
              value={name(played)}
            />
          )}
          {longest && (
            <Fact
              image={portrait(longest.id)}
              label={t.run.longest}
              value={t.run.longestValue(name(longest.id), longest.games)}
            />
          )}
          {run.group && run.groupRank && (
            <Link
              className="text-ink no-underline"
              params={{ groupId: run.group.id }}
              to="/groupes/$groupId"
            >
              <Fact
                image={
                  <span className="num grid size-14 place-items-center bg-raised text-[40px]">
                    {run.groupRank}
                  </span>
                }
                label={run.group.name}
                value={t.run.rank(run.groupRank)}
              />
            </Link>
          )}
        </div>
        <section className="flex flex-col gap-5">
          <SectionTitle
            aside={
              <Button
                className="max-lg:hidden"
                onClick={() => image.mutate()}
                pending={image.isPending && t.sending}
                size="sm"
                variant="secondary"
              >
                <Download aria-hidden />
                {t.run.image}
              </Button>
            }
            size="lg"
          >
            {t.run.fallen}
          </SectionTitle>
          <ul className="m-0 grid grid-cols-1 list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
            {[...run.fallen].reverse().map((fallen) => (
              <Grave
                epitaph
                fallen={fallen}
                history={run.history}
                key={fallen.championId}
              />
            ))}
          </ul>
          <Button
            className="lg:hidden"
            onClick={() => image.mutate()}
            pending={image.isPending && t.sending}
            variant="secondary"
          >
            <Download aria-hidden />
            {t.run.image}
          </Button>
        </section>
        <section className="flex flex-col gap-4">
          <SectionTitle size="lg">{t.run.games}</SectionTitle>
          <History games={run.history} />
        </section>
      </Page>
    </>
  )
}

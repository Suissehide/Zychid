import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionImage, ChampionPortrait, Versus } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Gauge, Note } from '@zychid/ui/data'
import { Skeleton } from '@zychid/ui/feedback'
import { PageTitle, SectionTitle } from '@zychid/ui/layout'
import { queries as common, useMe } from '@zychid/ui/site/api'
import { HEROES, useChampions } from '@zychid/ui/site/champions'
import { BigTitle, Questions, Section } from '@zychid/ui/site/landing'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import {
  ArrowRight,
  CircleCheck,
  Dices,
  DoorOpen,
  Flag,
  Link2,
  Lock,
  type LucideIcon,
  Minus,
  Plus,
  Skull as SkullIcon,
  TriangleAlert,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'

import { queries, type RunCard } from '../api'
import road from '../assets/route.jpg'
import roadMobile from '../assets/route-mobile.jpg'
import { FaceDown, Revealed, Turning } from '../components/draw'
import { Reel } from '../components/reel'
import { Figures, Ranking, RunGrid } from '../components/runs'
import {
  byUrgency,
  HeroPanel,
  isInDanger,
  nextUp,
  portraitState,
  Team,
  useStatus,
} from '../components/team'
import { useLanguage } from '../i18n'
import { drawShareImage, useShareImage } from '../shareImage'

export const HomePage = () => (useMe() ? <Home /> : <Landing />)

function Trace({
  champion,
  win,
  game,
  score,
  title,
  icon: Icon,
  text,
  tone,
}: {
  champion: number
  win: boolean
  game: number
  score: string
  title: string
  icon: LucideIcon
  text: string
  tone?: string
}) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  return (
    <article className="flex min-h-[132px] bg-surface">
      <ChampionImage
        className="w-28 shrink-0"
        name={name(champion)}
        src={tile(champion)}
      />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 px-3.5 py-3">
        <span className="flex items-center justify-between gap-2">
          <Note
            className={cn('font-bold', win ? 'text-win' : 'text-loss')}
            icon={win ? Flag : X}
          >
            {t.game.numbered(win ? t.game.win : t.game.loss, game)}
          </Note>
          <span className="num text-[20px]">{score}</span>
        </span>
        <span className="display text-[28px] leading-[30px]">{title}</span>
        <Note className={tone} icon={Icon}>
          {text}
        </Note>
      </div>
    </article>
  )
}

const EXAMPLE = [
  ['Nyxelle', 'Zen', 15, 4, 6],
  ['Léo', 'Objectif cent', 12, 2, 4],
  ['Torvak', 'Full tank', 11, 5, 3],
  ['Soraline', 'Une dernière', 9, 3, 0],
  ['Kaelvyr', 'Midlane ou rien', 7, 1, 2],
] as const

function ShareExample() {
  const { t } = useLanguage()
  const { art, name } = useChampions()
  const image = useShareImage()
  const garen = art(HEROES.garen)
  const { data } = useQuery({
    queryKey: ['exemple', t.languageName, garen.image],
    queryFn: async () => {
      const canvas = await drawShareImage(
        image({
          name: 'Le grand run',
          by: 'Léo',
          games: 31,
          wins: 19,
          captures: 9,
          fallen: 14,
          last: { name: name(HEROES.garen), ...garen },
        }),
      )
      return canvas.toDataURL('image/webp')
    },
    enabled: Boolean(garen.image),
    staleTime: Number.POSITIVE_INFINITY,
  })
  return data ? (
    <img alt="" className="block w-full" src={data} />
  ) : (
    <Skeleton className="aspect-[1200/630]" />
  )
}

function Landing() {
  const { t } = useLanguage()
  const { art, name, tile } = useChampions()
  const { ahri, garen, jinx, lux, teemo, yasuo, zyra } = HEROES
  const start = (label: string) => (
    <Button asChild variant="dark">
      <Link search={{ retour: '/commencer' }} to="/connexion">
        {label}
        <ArrowRight aria-hidden />
      </Link>
    </Button>
  )
  const team = [
    { championId: yasuo, loyalty: 2, energy: 5, rest: 0 },
    { championId: garen, loyalty: 4, energy: 5, rest: 0 },
    { championId: lux, loyalty: 8, energy: 0, rest: 2 },
    { championId: ahri, loyalty: 10, energy: 2, rest: 0 },
  ]
  const spin = [yasuo, ahri, jinx, garen, zyra]
  const [danger, locked, ready] = t.landing.legend
  return (
    <>
      <Versus
        className="items-start"
        height={680}
        {...art(yasuo)}
        imageHeight={300}
        tone="primary"
        width="50.5%"
      >
        <h1 className="display m-0 text-[clamp(72px,14.5cqw,184px)] leading-[0.97]">
          {t.landing.title.map((line) => (
            <span className="block" key={line}>
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-5 mb-5 max-w-[560px] font-semibold text-lead">
          {t.landing.text}
        </p>
        {start(t.nav.start)}
        <span className="mt-4 font-semibold text-sm">
          {t.landing.providers}
        </span>
      </Versus>

      <Page className="gap-[72px] pt-14 lg:gap-[104px] lg:pt-24 lg:pb-[104px]">
        <Section text={t.landing.traceText} title={t.landing.traceTitle}>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
            <Trace
              champion={garen}
              game={6}
              icon={Dices}
              score="6/1/9"
              text={t.landing.traceCapture}
              title={t.game.joins(name(zyra))}
              tone="text-ok"
              win
            />
            <Trace
              champion={jinx}
              game={7}
              icon={SkullIcon}
              score="2/7/4"
              text={t.landing.traceDeath}
              title={t.game.ko(name(jinx))}
              win={false}
            />
            <Trace
              champion={lux}
              game={12}
              icon={DoorOpen}
              score="3/2/15"
              text={t.landing.traceLeft}
              title={t.game.leaves(name(teemo))}
              win
            />
          </div>
        </Section>

        <Section text={t.landing.drawText} title={t.landing.drawTitle}>
          <div className="grid grid-cols-5 gap-2 lg:gap-5">
            {[ahri, jinx, lux].map((id) => (
              <Revealed championId={id} className="aspect-[249/340]" key={id} />
            ))}
            <Turning />
            <FaceDown />
          </div>
        </Section>

        <Section text={t.landing.spinText} title={t.landing.spinTitle}>
          <div className="mx-[calc(50%-50vw)]">
            <Reel champions={spin} />
          </div>
        </Section>

        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,416px)] lg:gap-16">
          <div className="max-lg:-mx-5">
            <HeroPanel run={{ team, storage: [] }} />
            <Team team={team.slice(1)} />
          </div>
          <div className="flex flex-col items-start gap-4 max-lg:order-first">
            <BigTitle>{t.landing.nextTitle}</BigTitle>
            <p className="m-0 text-base text-muted lg:text-lead">
              {t.landing.nextText}
            </p>
            <Note
              className="text-alert text-nav"
              icon={TriangleAlert}
              size={18}
            >
              {danger}
            </Note>
            <Note className="text-nav" icon={Lock} size={18}>
              {locked}
            </Note>
            <Note className="text-muted text-nav" icon={CircleCheck} size={18}>
              {ready}
            </Note>
          </div>
        </section>

        <Section text={t.landing.benchText} title={t.landing.benchTitle}>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
            {(
              [
                [yasuo, t.loyalty, t.landing.loyaltyText, 10, true],
                [ahri, t.energy, t.landing.energyText, 5, false],
              ] as const
            ).map(([id, label, text, max, isDanger]) => (
              <article className="flex min-h-[190px] bg-surface" key={label}>
                <ChampionImage
                  className="w-28 shrink-0 lg:w-[220px]"
                  name={name(id)}
                  src={tile(id)}
                />
                <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-4 lg:p-6">
                  <h3 className="m-0 font-bold text-lead">{label}</h3>
                  <p className="m-0 font-semibold text-nav">{text}</p>
                  <div className="[&_[role=img]>span:first-child]:sr-only">
                    <Gauge
                      danger={isDanger}
                      label={label}
                      max={max}
                      text={t.gauge(label, 2, max)}
                      value={2}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section text={t.landing.routeText} title={t.landing.routeTitle}>
          <picture className="mx-[calc(50%-50vw)] block">
            <source media="(min-width: 768px)" srcSet={road} />
            <img
              alt={t.landing.routeImage}
              className="block aspect-[3/4] max-h-[800px] w-full object-cover md:aspect-[9/5]"
              loading="lazy"
              src={roadMobile}
            />
          </picture>
        </Section>

        <Section text={t.landing.friendsText} title={t.landing.friendsTitle}>
          <div>
            <Ranking
              linked={false}
              mine="Léo"
              runs={EXAMPLE.map(([player, run, wins, captures, alive]) => ({
                id: player,
                name: run,
                player: { id: player, displayName: player, avatarUrl: null },
                wins,
                captures,
                alive,
                endedAt: alive ? null : '2026-12-20',
              }))}
            />
          </div>
        </Section>

        <section className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,660px)] lg:gap-14">
          <div className="flex flex-col gap-4">
            <BigTitle>{t.landing.shareTitle}</BigTitle>
            <p className="m-0 max-w-[560px] text-base text-muted lg:text-lead">
              {t.landing.shareText}
            </p>
          </div>
          <ShareExample />
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_minmax(0,808px)]">
          <BigTitle>{t.landing.questionsTitle}</BigTitle>
          <Questions items={t.landing.questions} />
        </section>
      </Page>

      <Versus
        className="items-start"
        height={460}
        {...art(jinx)}
        tone="alert"
        width="50.5%"
      >
        <h2 className="display m-0 mb-6 text-[clamp(56px,8.6cqw,112px)] leading-[0.94]">
          {t.landing.endTitle}
        </h2>
        {start(t.landing.endAction)}
      </Versus>
    </>
  )
}

function Home() {
  const runs = useQuery(queries.runs)
  if (runs.error) {
    return <Problem error={runs.error} />
  }
  if (!runs.data) {
    return <Loading />
  }
  const latest = (run: RunCard) => run.lastGame?.endedAt ?? run.startedAt
  const [active] = runs.data
    .filter((run) => !run.endedAt)
    .sort((a, b) => latest(b).localeCompare(latest(a)))
  if (runs.data.length === 0) {
    return <FirstVisit />
  }
  return (
    <Page className="gap-11">
      {active ? <Current run={active} /> : <Idle />}
      <Friends />
    </Page>
  )
}

function Friends() {
  const { t } = useLanguage()
  const { data } = useQuery(queries.friends)
  return data && data.length > 0 ? (
    <section className="flex flex-col gap-4">
      <SectionTitle size="lg">{t.home.friends}</SectionTitle>
      <RunGrid runs={data.slice(0, 3)} showPlayer />
    </section>
  ) : null
}

function Idle() {
  const { t } = useLanguage()
  return (
    <section className="flex flex-col items-start gap-5">
      <PageTitle>{t.home.idleTitle}</PageTitle>
      <p className="m-0 text-lead text-muted">{t.home.idleText}</p>
      <Button asChild>
        <Link to="/commencer">
          {t.nav.start}
          <ArrowRight aria-hidden />
        </Link>
      </Button>
    </section>
  )
}

/** Date de la visite d'avant : elle ne change qu'après une demi-heure d'absence. */
function useLastVisit() {
  const [last] = useState(() => {
    const now = Date.now()
    const seen = Number(localStorage.getItem('vu') ?? now)
    const before = Number(localStorage.getItem('visite') ?? now)
    return now - seen > 30 * 60_000 ? seen : before
  })
  useEffect(() => {
    localStorage.setItem('visite', String(last))
    localStorage.setItem('vu', String(Date.now()))
  }, [last])
  return last
}

function News({ run }: { run: RunCard }) {
  const { t } = useLanguage()
  const { name } = useChampions()
  const { data } = useQuery(queries.run(run.id))
  const last = useLastVisit()
  const games = (data?.history ?? []).filter(
    (game) => !game.remake && new Date(game.endedAt).getTime() > last,
  )
  const wins = games.filter((game) => game.win).length
  const events = games.flatMap((game) => game.events)
  const next = nextUp(run.team)
  const lines = [
    ['captured', Plus, 'text-ok'],
    ['died', SkullIcon, 'text-ink'],
    ['left', DoorOpen, 'text-ink'],
  ] as const
  return (
    <div className="flex flex-col items-start gap-2">
      <h2 className="display m-0 mb-1 text-[28px] leading-7">{t.home.since}</h2>
      {games.length === 0 ? (
        <Note className="text-muted" icon={Minus}>
          {t.home.nothing}
        </Note>
      ) : (
        <Note
          className={wins ? 'text-win' : 'text-loss'}
          icon={wins ? Flag : X}
        >
          {t.home.results(wins, games.length - wins)}
        </Note>
      )}
      {run.spins > 0 && (
        <Note className="text-primary" icon={Dices}>
          {t.roulette.waiting}
        </Note>
      )}
      {lines.flatMap(([type, icon, tone]) =>
        events
          .filter((event) => event.type === type)
          .map((event) => (
            <Note
              className={tone}
              icon={icon}
              key={`${type}${event.championId}`}
            >
              {t.game[type](name(event.championId))}
            </Note>
          )),
      )}
      {next && next.loyalty <= 3 && (
        <Note className="text-alert" icon={TriangleAlert}>
          {t.home.danger(name(next.championId), next.loyalty)}
        </Note>
      )}
    </div>
  )
}

function Current({ run }: { run: RunCard }) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const status = useStatus()
  const hero = nextUp(run.team)
  const others = byUrgency(run.team).filter((member) => member !== hero)
  return (
    <section className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-14">
      <div className="flex flex-col items-start gap-5">
        <div>
          <span className="mb-3 block font-semibold text-muted lg:mb-4">
            {t.home.current}
          </span>
          <PageTitle>{run.name}</PageTitle>
        </div>
        <div className="flex gap-12">
          <Figures run={run} size="page" />
        </div>
        <News run={run} />
        <Button asChild className="max-lg:w-full">
          <Link params={{ runId: run.id }} to="/runs/$runId">
            {t.home.see(run.name)}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <div className="max-lg:-mx-5">
          <HeroPanel run={run} />
        </div>
        <ul className="m-0 grid grid-cols-1 list-none grid-cols-2 gap-4 p-0 lg:grid-cols-4">
          {others.map((member) => (
            <li
              className="flex min-w-0 items-center gap-3"
              key={member.championId}
            >
              <ChampionPortrait
                name={name(member.championId)}
                size={56}
                src={tile(member.championId)}
                state={portraitState(member)}
              />
              <span className="flex min-w-0 flex-col">
                <span className="display truncate text-[26px] leading-[26px]">
                  {name(member.championId)}
                </span>
                <span
                  className={cn(
                    'font-semibold text-xs',
                    isInDanger(member) ? 'text-alert' : 'text-muted',
                  )}
                >
                  {status(member).text}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function FirstVisit() {
  const { t } = useLanguage()
  const me = useMe()
  const accounts = useQuery(common.accounts)
  const isLinked = Boolean(accounts.data?.length)
  return (
    <Page className="gap-11">
      <div className="flex flex-col gap-8 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex flex-col gap-4">
          <PageTitle size="lg">
            {t.first.title(me?.displayName ?? '')}
          </PageTitle>
          <p className="m-0 max-w-[720px] font-semibold text-lead">
            {t.first.text}
          </p>
        </div>
        <div className="grid shrink-0 grid-cols-5 gap-2.5 lg:self-start xl:mt-7">
          {['a', 'b', 'c', 'd', 'e'].map((card) => (
            <FaceDown className="aspect-[105/150] lg:w-[105px]" key={card} />
          ))}
        </div>
      </div>
      <ol className="m-0 list-none p-0">
        {t.first.steps.map(([title, text], index) => {
          const isCurrent = index === (isLinked ? 1 : 0)
          const isDone = isLinked && index === 0
          return (
            <li
              className={cn(
                'flex flex-wrap items-center gap-4 border-line border-t-2 py-5 last:border-b-2',
                !isCurrent && 'text-muted',
              )}
              key={title}
            >
              <span
                className={cn(
                  'display grid size-14 shrink-0 place-items-center text-[36px] leading-none',
                  isCurrent ? 'bg-primary text-ground' : 'bg-raised',
                )}
              >
                {isDone ? <CircleCheck aria-hidden size={28} /> : index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="display m-0 text-[32px] leading-8">{title}</h2>
                <p className="m-0 mt-1 font-semibold text-nav">{text}</p>
              </div>
              {isCurrent && (
                <Button asChild className="max-lg:w-full">
                  {isLinked ? (
                    <Link to="/commencer">
                      {t.first.draw}
                      <ArrowRight aria-hidden />
                    </Link>
                  ) : (
                    <Link to="/lier">
                      <Link2 aria-hidden />
                      {t.first.link}
                    </Link>
                  )}
                </Button>
              )}
            </li>
          )
        })}
      </ol>
      <Friends />
    </Page>
  )
}

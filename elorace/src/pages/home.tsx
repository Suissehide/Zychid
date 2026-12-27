import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Versus } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { PageTitle, SectionTitle } from '@zychid/ui/layout'
import { queries as common, useMe } from '@zychid/ui/site/api'
import { HEROES, useChampions } from '@zychid/ui/site/champions'
import { BigTitle, Questions, Section } from '@zychid/ui/site/landing'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useRankName } from '@zychid/ui/site/riot-account'
import {
  ArrowRight,
  CircleCheck,
  Clock,
  Flame,
  Link2,
  Moon,
  Pause,
  Plus,
  Skull,
  Swords,
  TrendingUp,
  Trophy,
} from 'lucide-react'
import type { CSSProperties } from 'react'

import { type Card, queries } from '../api'
import { statusOf } from '../challenge'
import { CardGrid } from '../components/cards'
import { RankCurve } from '../components/curve'
import { AnyDuel, Duel } from '../components/duel'
import { GameTag } from '../components/game-tag'
import { Invitations } from '../components/invitations'
import { Ranking } from '../components/ranking'
import { Records } from '../components/stats'
import { useDates, useNow } from '../components/time'
import { CURVES, FROM, LINES, MAX_GAMES, ME, TO } from '../example'
import { useLanguage } from '../i18n'

export const HomePage = () => (useMe() ? <Home /> : <Landing />)

const STEP_ICONS = [Link2, Swords, TrendingUp]

function Landing() {
  const { t } = useLanguage()
  const { art, name, tile } = useChampions()
  const { day } = useDates()
  const rankName = useRankName()
  const { ahri, garen, jinx, lux, yasuo, zyra } = HEROES
  const start = (
    <Button asChild className="@max-[720px]:w-full" variant="dark">
      <Link search={{ retour: '/creer' }} to="/connexion">
        {t.nav.create}
        <ArrowRight aria-hidden />
      </Link>
    </Button>
  )
  const silver = rankName({ tier: 'SILVER', division: 'IV', leaguePoints: 0 })
  const rank = (tier: string, division: string, lp: number) =>
    `${rankName({ tier, division, leaguePoints: lp })}, ${t.lp(lp)}`
  return (
    <>
      <Versus
        className="items-start @min-[720px]:pr-14"
        height={680}
        {...art(ahri)}
        imageHeight={318}
        tone="primary"
        width="50.5%"
      >
        <h1 className="display m-0 text-[clamp(72px,26.6cqw,150px)] leading-[0.9] @min-[720px]:text-[clamp(72px,13.2cqw,200px)]">
          {t.landing.title.map((line) => (
            <span className="block" key={line}>
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-4 mb-4 max-w-[480px] text-pretty font-medium text-base lg:my-[22px] lg:text-[22px] lg:leading-[31px]">
          {t.landing.text}
        </p>
        {start}
        <span className="mt-4 font-semibold text-sm lg:mt-[22px]">
          {t.landing.providers}
        </span>
      </Versus>
      <div className="mt-1.5">
        <Duel
          left={{
            name: 'Nyxelle',
            ...art(zyra),
            text: `${t.place(1)}, ${rank('GOLD', 'I', 64)}`,
          }}
          right={{
            name: ME,
            ...art(garen),
            text: `${t.place(2)}, ${rank('GOLD', 'II', 80)}`,
          }}
          score={t.lp(84)}
          text={t.duel.watch}
        />
      </div>

      <Page className="gap-12 pt-12 pb-14 lg:gap-[104px] lg:pt-[104px] lg:pb-28">
        <div className="flex flex-col gap-3">
          <span className="font-semibold text-muted text-sm">
            {t.landing.example}
          </span>
          <Ranking game="lol" maxGames={MAX_GAMES} meId={ME} rows={LINES} />
        </div>
        <div id="etapes">
          <Section text={t.landing.stepsText} title={t.landing.stepsTitle}>
            <ol className="m-0 grid list-none grid-cols-1 p-0 lg:grid-cols-3 lg:gap-10">
              {t.landing.steps.map(([title, text], index) => {
                const Icon = STEP_ICONS[index] ?? Link2
                return (
                  <li
                    className="grid grid-cols-[36px_minmax(0,1fr)] gap-x-[18px] gap-y-1 border-line border-t-2 py-3.5 lg:flex lg:flex-col lg:gap-2.5 lg:pt-[18px] lg:pb-0"
                    key={title}
                  >
                    <span className="row-span-2 flex items-start lg:items-end justify-between">
                      <span
                        aria-hidden
                        className="display text-[72px] text-primary leading-[60px] lg:text-[92px] lg:leading-[80px]"
                      >
                        {index + 1}
                      </span>
                      <Icon aria-hidden className="max-lg:hidden" size={36} />
                    </span>
                    <h3 className="display m-0 text-[28px] leading-7 lg:text-[36px] lg:leading-9">
                      {title}
                    </h3>
                    <p className="m-0 font-medium text-muted text-nav lg:text-base">
                      {text}
                    </p>
                  </li>
                )
              })}
            </ol>
          </Section>
        </div>
        <Section text={t.landing.curveText} title={t.landing.curveTitle}>
          <RankCurve from={FROM} meId={ME} players={CURVES} to={TO} />
        </Section>
        <Section text={t.landing.waysText} title={t.landing.waysTitle}>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-6">
            {(
              [
                [Trophy, t.form.final, t.landing.final],
                [TrendingUp, t.form.progress, t.landing.progress],
              ] as const
            ).map(([Icon, title, text]) => (
              <div className="flex gap-5 bg-surface p-5 lg:p-8" key={title}>
                <Icon aria-hidden className="mt-1" size={36} />
                <div>
                  <h3 className="display m-0 text-[36px] leading-9 lg:text-[54px] lg:leading-[52px]">
                    {title}
                  </h3>
                  <p className="m-0 mt-2 font-medium text-muted lg:text-lead">
                    {text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Section>
        <Section text={t.landing.statsText} title={t.landing.statsTitle}>
          <Records
            items={[
              {
                icon: Flame,
                title: t.stats.fire,
                who: 'Nyxelle',
                image: tile(zyra),
                text: t.stats.fireText(4, true),
              },
              {
                icon: TrendingUp,
                title: t.stats.comeback,
                who: ME,
                image: tile(garen),
                text: t.stats.comebackText(96, day(FROM + 14 * 86_400_000)),
              },
              {
                icon: Clock,
                title: t.stats.noLife,
                who: 'Kaelvyr',
                image: tile(lux),
                text: t.stats.noLifeText(100, 3),
              },
              {
                icon: Pause,
                title: t.stats.stuck,
                who: 'Pikalune',
                image: tile(yasuo),
                text: t.stats.stuckText(61, silver),
              },
              {
                icon: Skull,
                title: t.stats.feeder,
                who: 'Torvak',
                image: tile(jinx),
                text: t.stats.feederText('1/14/3', name(jinx)),
              },
              {
                icon: Moon,
                title: t.stats.night,
                who: 'Soraline',
                image: tile(ahri),
                text: t.stats.nightText(17),
              },
            ]}
          />
        </Section>
        <section
          className="grid grid-cols-1 gap-4 lg:grid-cols-[460px_minmax(0,1fr)] lg:gap-[60px]"
          id="questions"
        >
          <BigTitle>{t.landing.questionsTitle}</BigTitle>
          <Questions items={t.landing.questions} />
        </section>
      </Page>
      <Versus
        className="items-start @min-[720px]:pr-14"
        height={460}
        {...art(lux)}
        imageHeight={258}
        tone="primary"
        width="50.5%"
      >
        <h2 className="display m-0 mb-5 text-[clamp(56px,16.4cqw,90px)] leading-[0.94] @min-[720px]:text-[clamp(56px,7.8cqw,120px)] lg:mb-7">
          {t.landing.end}
        </h2>
        {start}
      </Versus>
    </>
  )
}

function Home() {
  const { t } = useLanguage()
  const now = useNow()
  const { data, error } = useQuery(queries.challenges)
  if (error) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  const mine = data.filter(({ isIn }) => isIn)
  if (mine.length === 0) {
    return <FirstVisit />
  }
  const active = mine.filter((card) => statusOf(card, now) === 'active')
  const soon = mine.filter((card) => statusOf(card, now) === 'upcoming')
  const done = mine.filter((card) => statusOf(card, now) === 'done')
  const [first] = active
  const [soonTitle, soonText] = t.list.empty.active
  return (
    <>
      <Page className="pb-5 empty:hidden lg:pb-7">
        <Invitations />
      </Page>
      {first && <Current card={first} now={now} />}
      <Page className={first ? 'pt-8 lg:pt-9' : undefined}>
        {active.length > 0 ? (
          <section className="flex flex-col gap-3.5">
            <SectionTitle>{t.home.active}</SectionTitle>
            <CardGrid cards={active} />
          </section>
        ) : (
          <div className="flex flex-col gap-3">
            <PageTitle>{soonTitle}</PageTitle>
            <p className="m-0 text-lead">{soonText}</p>
          </div>
        )}
        {soon.length > 0 && (
          <section className="flex flex-col gap-3.5">
            <SectionTitle>{t.home.soon}</SectionTitle>
            <CardGrid cards={soon} />
          </section>
        )}
        <Button
          asChild
          className="lg:self-start"
          variant={first ? 'secondary' : 'primary'}
        >
          <Link to="/creer">
            <Plus aria-hidden />
            {t.nav.create}
          </Link>
        </Button>
        {active.length + soon.length === 0 && (
          <section className="flex flex-col gap-3.5">
            <SectionTitle>{t.list.tabs.done}</SectionTitle>
            <CardGrid cards={done} />
          </section>
        )}
      </Page>
    </>
  )
}

/** Le défi en cours le plus proche de sa fin, avec le joueur à rattraper. */
function Current({ card, now }: { card: Card; now: number }) {
  const { t } = useLanguage()
  const { left } = useDates()
  const me = useMe()
  return (
    <>
      <Page className="pb-5 lg:pb-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-x-5 gap-y-1 lg:flex-row lg:items-baseline">
            <h1 className="display wrap-anywhere m-0 text-[48px] leading-[46px] lg:text-[60px] lg:leading-[60px]">
              {card.name}
            </h1>
            <span className="flex items-center gap-3 font-semibold text-muted">
              <GameTag className="text-ink" game={card.game} />
              {t.time.still(left(card.endsAt, now))}
            </span>
          </div>
          <Button asChild>
            <Link params={{ challengeId: card.id }} to="/defis/$challengeId">
              {t.home.see}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </Page>
      <AnyDuel challenge={card} meId={me?.id} />
    </>
  )
}

function FirstVisit() {
  const { t } = useLanguage()
  const me = useMe()
  const accounts = useQuery(common.accounts)
  const isLinked = Boolean(accounts.data?.length)
  const name = me?.displayName ?? ''
  return (
    <>
      <Page className="pb-4 empty:hidden lg:pb-4">
        <Invitations />
      </Page>
      <Page className="gap-3 pb-6 lg:gap-3 lg:pb-7">
        <PageTitle>{t.first.title(name)}</PageTitle>
        <p className="m-0 text-lead">{t.first.text}</p>
      </Page>
      <div className="duel" style={{ '--duel-h': '400px' } as CSSProperties}>
        <div className="duel-frame duel-plain">
          <div className="duel-side duel-left">
            <span className="duel-flat bg-surface" />
            <div className="duel-text">
              <span className="flex items-center gap-5 lg:gap-10">
                <span
                  aria-hidden
                  className="display text-[180px] text-muted leading-none lg:text-[330px]"
                >
                  ?
                </span>
                <span className="flex flex-col">
                  <span className="display text-[48px] leading-[46px] lg:text-[84px] lg:leading-[78px]">
                    {t.first.rival}
                  </span>
                  <span className="font-bold text-muted text-nav lg:text-[19px]">
                    {t.first.rivalText}
                  </span>
                </span>
              </span>
            </div>
          </div>
          <div className="duel-side duel-right text-ground">
            <span className="duel-flat bg-primary" />
            <div className="duel-text">
              <span
                className="display duel-name"
                style={{ '--length': name.length } as CSSProperties}
              >
                {name}
              </span>
              <span className="font-bold text-nav lg:text-[19px]">
                {t.first.ready}
              </span>
            </div>
          </div>
        </div>
      </div>
      <Page className="pt-9">
        <ol className="m-0 list-none p-0">
          {t.first.steps.map(([title, text], index) => {
            const isCurrent = index === (isLinked ? 1 : 0)
            return (
              <li
                className={cn(
                  'flex flex-wrap items-center gap-5 border-line border-t-2 py-[22px]',
                  !isCurrent && 'text-muted',
                )}
                key={title}
              >
                <span
                  className={cn(
                    'display grid size-14 shrink-0 place-items-center text-[40px] leading-none',
                    isCurrent ? 'bg-primary text-ground' : 'bg-raised',
                  )}
                >
                  {isLinked && index === 0 ? (
                    <CircleCheck aria-hidden size={28} />
                  ) : (
                    index + 1
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="display m-0 text-[34px] leading-[34px]">
                    {title}
                  </h2>
                  <p className="m-0 mt-1 text-nav">{text}</p>
                </div>
                {isCurrent && (
                  <Button asChild className="max-lg:w-full">
                    {isLinked ? (
                      <Link to="/creer">
                        <Plus aria-hidden />
                        {t.nav.create}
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
      </Page>
    </>
  )
}

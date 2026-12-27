import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { Note } from '@zychid/ui/data'
import { toast } from '@zychid/ui/feedback'
import { PageTitle } from '@zychid/ui/layout'
import { isCalm } from '@zychid/ui/motion'
import { api, queryClient, refresh } from '@zychid/ui/site/api'
import { useChampions } from '@zychid/ui/site/champions'
import { Page } from '@zychid/ui/site/page'
import { Loading, Missing, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import {
  ArrowLeftRight,
  ArrowRight,
  Dices,
  Flag,
  Package,
  RefreshCw,
} from 'lucide-react'
import { type ReactNode, useRef, useState } from 'react'

import { type Game, queries, type Run } from '../api'
import { Reel, type ReelHandle } from '../components/reel'
import { useLanguage } from '../i18n'

type Spun = Game & { roulette: NonNullable<Game['roulette']> }

export function RoulettePage({
  runId,
  matchId,
}: {
  runId: string
  matchId: string
}) {
  const { data: run, error } = useQuery(queries.run(runId))
  useTitle(run?.name)
  if (error && !run) {
    return <Problem error={error} />
  }
  if (!run) {
    return <Loading />
  }
  const game = run.history.find((one) => one.matchId === matchId)
  return game?.roulette?.candidates.length ? (
    <Roulette game={game as Spun} key={matchId} run={run} />
  ) : (
    <Missing />
  )
}

function Roulette({ run, game }: { run: Run; game: Spun }) {
  const { t, errorText } = useLanguage()
  const { name } = useChampions()
  const reel = useRef<ReelHandle>(null)
  const [isSpinning, setSpinning] = useState(false)
  const { candidates, winner } = game.roulette
  const ids = candidates.map((one) => one.championId)
  const isSingle = ids.length === 1
  const shown = isSpinning ? null : winner

  const spin = useMutation({
    mutationFn: () =>
      api<Run>(`/runs/${run.id}/roulette`, 'POST', { matchId: game.matchId }),
    onSuccess: async (fresh) => {
      const drawn = fresh.history.find((one) => one.matchId === game.matchId)
        ?.roulette?.winner
      if (drawn && !isSingle) {
        await turn(drawn)
      }
      queryClient.setQueryData(queries.run(run.id).queryKey, fresh)
      refresh('runs')
    },
    onError: (error) => {
      toast(errorText(error), 'error')
      refresh('runs', run.id)
    },
  })
  const turn = async (id: number) => {
    setSpinning(true)
    await reel.current?.spin(id)
    setSpinning(false)
  }
  const isBusy = isSpinning || spin.isPending

  if (isSingle) {
    return (
      <Single
        action={
          run.isMine && !winner ? (
            <Button
              onClick={() => spin.mutate()}
              pending={spin.isPending && t.sending}
            >
              {t.continue}
              <ArrowRight aria-hidden />
            </Button>
          ) : (
            <SeeTeam run={run} />
          )
        }
        championId={ids[0] ?? 0}
      />
    )
  }

  return (
    <>
      <div className="flex min-h-[230px] flex-col justify-end lg:min-h-[238px]">
        {shown ? (
          <Result
            championId={shown}
            onReplay={isCalm() ? undefined : () => turn(shown)}
            run={run}
          />
        ) : (
          <Intro game={game} run={run}>
            <Launch isBusy={isBusy} onSpin={() => spin.mutate()} run={run} />
          </Intro>
        )}
      </div>
      <Reel champions={ids} ref={reel} winner={shown} />
      <Page className="gap-7 pt-5 lg:pt-8">
        {!shown && (
          <div className="flex flex-col lg:hidden">
            <Launch isBusy={isBusy} onSpin={() => spin.mutate()} run={run} />
          </div>
        )}
        {shown && isCalm() && (
          <p className="m-0 text-muted">{t.roulette.calm}</p>
        )}
        <Inside candidates={candidates} />
      </Page>
      <span aria-live="polite" className="sr-only">
        {isBusy ? t.roulette.spinning : shown && t.roulette.yours(name(shown))}
      </span>
    </>
  )
}

function Intro({
  run,
  game,
  children,
}: {
  run: Run
  game: Spun
  children: ReactNode
}) {
  const { t } = useLanguage()
  const { name } = useChampions()
  return (
    <div className="flex flex-col gap-5 px-5 pt-2 pb-5 lg:flex-row lg:items-end lg:justify-between lg:px-14 lg:pb-[30px]">
      <div className="flex flex-col gap-2">
        <Note className="font-bold text-nav text-win" icon={Flag}>
          {t.roulette.from(name(game.championId), game.number ?? 0)}
        </Note>
        <PageTitle size="lg">{t.roulette.title}</PageTitle>
        <p className="m-0 font-semibold text-base lg:text-lead">
          {t.roulette[run.captureOn](game.roulette.candidates.length)}
        </p>
      </div>
      <div className="max-lg:hidden">{children}</div>
    </div>
  )
}

function Launch({
  run,
  isBusy,
  onSpin,
}: {
  run: Run
  isBusy: boolean
  onSpin: () => void
}) {
  const { t } = useLanguage()
  return run.isMine ? (
    <Button disabled={isBusy} onClick={onSpin}>
      <Dices aria-hidden />
      {isBusy ? t.roulette.spinning : t.roulette.spin}
    </Button>
  ) : (
    <Note className="text-muted" icon={Dices}>
      {t.roulette.notYet}
    </Note>
  )
}

const SeeTeam = ({
  run,
  variant,
}: {
  run: Run
  variant?: 'dark' | 'primary'
}) => {
  const { t } = useLanguage()
  return (
    <Button asChild variant={variant}>
      <Link params={{ runId: run.id }} to="/runs/$runId">
        {t.roulette.seeTeam}
        <ArrowRight aria-hidden />
      </Link>
    </Button>
  )
}

function Result({
  run,
  championId,
  onReplay,
}: {
  run: Run
  championId: number
  onReplay?: () => void
}) {
  const { t } = useLanguage()
  const { name } = useChampions()
  const has = (zone: Run['team']) =>
    zone.some((member) => member.championId === championId)
  const isStored = has(run.storage)
  const canSwap = isStored && run.isMine && !run.endedAt
  return (
    <div className="on-flat flex min-h-[160px] flex-col gap-4 bg-primary px-5 py-5 text-ground lg:flex-row lg:items-center lg:justify-between lg:px-14 lg:py-6">
      <div className="flex flex-col gap-2">
        <Note className="font-bold text-nav" icon={Dices}>
          {t.roulette.fell}
        </Note>
        <h1 className="display m-0 text-[48px] leading-[46px] lg:text-[72px] lg:leading-[68px]">
          {t.roulette.yours(name(championId))}
        </h1>
        {(isStored || has(run.team)) && (
          <p className="m-0 font-semibold lg:text-lead">
            {isStored
              ? t.roulette.toStorage(name(championId))
              : t.roulette.toTeam}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2.5 max-lg:flex-col xl:shrink-0 xl:flex-nowrap">
        {isStored ? (
          <Button asChild variant="dark">
            <Link
              params={{ runId: run.id }}
              search={{ onglet: 'stockage' }}
              to="/runs/$runId"
            >
              <Package aria-hidden />
              {t.roulette.seeStorage}
            </Link>
          </Button>
        ) : (
          <SeeTeam run={run} variant="dark" />
        )}
        {canSwap && (
          <Button asChild variant="darkOutline">
            <Link
              params={{ runId: run.id }}
              search={{ onglet: 'stockage', champion: championId }}
              to="/runs/$runId"
            >
              <ArrowLeftRight aria-hidden />
              {t.roulette.swap}
            </Link>
          </Button>
        )}
        {onReplay && (
          <Button
            className="text-ground hover:bg-ground hover:text-ink"
            onClick={onReplay}
            variant="ghost"
          >
            <RefreshCw aria-hidden />
            {t.roulette.again}
          </Button>
        )}
      </div>
    </div>
  )
}

function Inside({
  candidates,
}: {
  candidates: Spun['roulette']['candidates']
}) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  return (
    <section className="flex max-w-[760px] flex-col gap-2.5">
      <h2 className="m-0 font-bold text-muted text-sm">{t.roulette.list}</h2>
      <ul className="m-0 grid list-none grid-cols-5 gap-2.5 p-0">
        {candidates.map(({ championId, kills }) => (
          <li className="flex min-w-0 flex-col" key={championId}>
            <ChampionImage
              className="mb-1.5 aspect-square w-full max-w-[72px]"
              name={name(championId)}
              src={tile(championId)}
            />
            <span className="truncate font-bold text-sm">
              {name(championId)}
            </span>
            <span className="text-muted text-xs">
              {t.roulette.killCount(kills)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Single({
  championId,
  action,
}: {
  championId: number
  action: ReactNode
}) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  return (
    <Page className="items-start">
      <PageTitle>{t.roulette.single}</PageTitle>
      <span className="flex w-[230px] flex-col">
        <ChampionImage
          className="h-[241px] w-full"
          name={name(championId)}
          src={tile(championId)}
        />
        <span className="display grid h-[69px] place-items-center bg-primary text-[40px] text-ground leading-none">
          {name(championId)}
        </span>
      </span>
      <p className="m-0 max-w-[560px] font-semibold text-lead">
        {t.roulette.singleText(name(championId))}
      </p>
      {action}
    </Page>
  )
}

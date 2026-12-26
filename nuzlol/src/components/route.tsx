import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { useChampions } from '@zychid/ui/site/champions'
import { ArrowLeft, ArrowRight, Flag, Play, Skull } from 'lucide-react'
import { type RefObject, useEffect, useMemo, useRef, useState } from 'react'

import type { Run } from '../api'
import { useLanguage } from '../i18n'
import { routeOf, type Step } from '../route'
import { mountRoute, type RouteScene } from '../routeScene'
import { Effects, Result, Score } from './games'
import { isCalm } from './reel'

const STEP_MS = 1900

function Faces({ label, ids }: { label: string; ids: number[] }) {
  const { name, tile } = useChampions()
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-semibold text-muted text-xs">{label}</span>
      <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
        {ids.map((id) => (
          <li key={id}>
            <ChampionImage className="size-9" name={name(id)} src={tile(id)} />
            <span className="sr-only">{name(id)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const Heading = ({ children }: { children: string }) => (
  <h2 className="display m-0 text-[30px] leading-[30px] lg:text-[42px] lg:leading-[42px]">
    {children}
  </h2>
)

function Played({ step, total }: { step: Step; total: number }) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const { game, alive } = step
  return (
    <>
      <div className="flex items-baseline gap-3">
        <Heading>{t.route.game(game.number ?? 0)}</Heading>
        <span className="font-semibold text-muted text-nav">
          {t.route.of(total)}
        </span>
        <span className="ml-auto">
          <Result game={game} />
        </span>
      </div>
      <div className="flex items-center gap-3.5">
        <ChampionImage
          className="size-14 shrink-0"
          name={name(game.championId)}
          src={tile(game.championId)}
        />
        <span className="flex min-w-0 flex-col">
          <span className="font-bold text-lead">{name(game.championId)}</span>
          <span className="text-muted text-sm">
            {t.game.minutes(Math.round(game.duration / 60))},{' '}
            {t.route.cs(game.cs)}
          </span>
        </span>
        <span className="ml-auto">
          <Score className="text-[34px] leading-9" game={game} />
        </span>
      </div>
      <Effects game={game} />
      <Faces ids={alive} label={t.route.alive(alive.length)} />
    </>
  )
}

function ToPlay({ run, number }: { run: Run; number: number }) {
  const { t } = useLanguage()
  return (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <Heading>{t.route.game(number)}</Heading>
        <span className="font-bold text-primary">{t.route.toPlay}</span>
      </div>
      <p className="m-0">{t.route.fog}</p>
      <Faces
        ids={run.team.map(({ championId }) => championId)}
        label={t.route.team}
      />
    </>
  )
}

/** Toutes les étapes en vignettes ; pendant la rediffusion, la suite est cachée. */
function Strip({
  steps,
  last,
  at,
  hiddenFrom,
  onPick,
}: {
  steps: Step[]
  last: number
  at: number
  hiddenFrom: number
  onPick: (index: number) => void
}) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const box = list.current
    const one = box?.children[at] as HTMLElement | undefined
    if (box && one) {
      box.scrollLeft = one.offsetLeft - (box.clientWidth - one.clientWidth) / 2
    }
  }, [at])
  const cell = (index: number) =>
    cn(
      'flex h-16 w-full cursor-pointer flex-col border-0 bg-surface p-0 text-ink',
      index === at && 'relative z-1 outline-4 outline-primary outline-solid',
      index > hiddenFrom && '*:invisible',
    )
  const band = (index: number, tone: string) =>
    cn(
      'num flex h-5 w-full items-center justify-center gap-1 text-[16px] text-ground leading-5',
      index === at ? 'bg-primary' : tone,
    )
  return (
    <ol
      className="relative m-0 flex list-none gap-1.5 overflow-x-auto p-1"
      ref={list}
    >
      {steps.map(({ game }, index) => {
        const Icon = game.win ? Flag : Skull
        return (
          <li className="min-w-12 flex-1" key={game.matchId}>
            <button
              aria-current={index === at ? 'step' : undefined}
              aria-label={t.stats.gameBar(
                game.number ?? 0,
                name(game.championId),
                game.win ? t.game.win : t.game.loss,
                `${game.kills}/${game.deaths}/${game.assists}`,
              )}
              className={cell(index)}
              onClick={() => onPick(index)}
              type="button"
            >
              <ChampionImage
                className={cn('h-11 w-full', !game.win && 'grayscale')}
                name={name(game.championId)}
                src={tile(game.championId)}
              />
              <span className={band(index, game.win ? 'bg-win' : 'bg-loss')}>
                <Icon aria-hidden size={13} strokeWidth={2.4} />
                {game.number}
              </span>
            </button>
          </li>
        )
      })}
      {last === steps.length && (
        <li className="min-w-12 flex-1">
          <button
            aria-current={at === last ? 'step' : undefined}
            aria-label={`${t.route.game(last + 1)}, ${t.route.toPlay}`}
            className={cell(last)}
            onClick={() => onPick(last)}
            type="button"
          >
            <span className="display grid h-11 w-full place-items-center text-[34px] text-primary leading-none">
              ?
            </span>
            <span className={band(last, 'bg-primary')}>{last + 1}</span>
          </button>
        </li>
      )}
    </ol>
  )
}

/** Le décor suit les étapes ; sans lui, tout le reste de l'onglet marche. */
function useScene(
  canvas: RefObject<HTMLCanvasElement | null>,
  { steps, last }: { steps: Step[]; last: number },
  start: number,
  on: { step: (index: number) => void; grab: () => void },
) {
  const scene = useRef<RouteScene>(null)
  const latest = useRef({ start, on })
  latest.current = { start, on }
  const { name, tile } = useChampions()
  const { t } = useLanguage()
  useEffect(() => {
    const element = canvas.current
    if (!element) {
      return
    }
    let isGone = false
    const games = steps.map(({ game }) => {
      const event =
        game.events.find(({ type }) => type === 'died') ??
        game.events.find(({ type }) => type === 'left' || type === 'captured')
      return {
        win: game.win,
        champion: name(game.championId),
        image: tile(game.championId),
        score: `${game.kills}/${game.deaths}/${game.assists}`,
        event: event && {
          type: event.type,
          champion: name(event.championId),
        },
      }
    })
    mountRoute(element, {
      games,
      last,
      start: latest.current.start,
      toPlay: t.route.toPlay,
      isWide: matchMedia('(min-width: 1024px)').matches,
      onStep: (index) => latest.current.on.step(index),
      onGrab: () => latest.current.on.grab(),
    })
      .then((mounted) => {
        if (isGone) {
          mounted.destroy()
          return
        }
        scene.current = mounted
        element.style.opacity = '1'
      })
      // Pas de 3D sur cet appareil : les étapes et les détails suffisent.
      .catch(() => undefined)
    return () => {
      isGone = true
      scene.current?.destroy()
      scene.current = null
    }
  }, [canvas, steps, last, name, tile, t])
  return scene
}

/** Le run vu du dessus : une étape par partie, et le brouillard après. */
export function Route({ run }: { run: Run }) {
  const { t } = useLanguage()
  // Relu toutes les minutes : même run, même route, donc pas de décor remonté.
  const played = JSON.stringify([run.history, run.endedAt, run.starters])
  // biome-ignore lint/correctness/useExhaustiveDependencies: voir au-dessus
  const route = useMemo(() => routeOf(run), [played])
  const { steps, last } = route
  const [at, setAt] = useState(Math.max(0, steps.length - 1))
  const [isReplaying, setReplaying] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const show = (index: number) =>
    setAt(Math.max(0, Math.min(last, Math.round(index))))
  const stop = () => {
    setReplaying(false)
    scene.current?.fog(last)
  }
  const scene = useScene(canvas, route, at, {
    step: show,
    grab: () => isReplaying && stop(),
  })
  const go = (index: number) => {
    stop()
    const to = Math.max(0, Math.min(last, index))
    if (isCalm()) {
      scene.current?.jump(to)
    } else {
      scene.current?.go(to)
    }
    show(to)
  }
  const replay = () => {
    setReplaying(true)
    scene.current?.fog(0, true)
    scene.current?.jump(0)
    show(0)
  }

  useEffect(() => {
    if (!isReplaying) {
      return
    }
    let step = 0
    const timer = setInterval(() => {
      step += 1
      if (step > last) {
        setReplaying(false)
        return
      }
      scene.current?.fog(step)
      if (isCalm()) {
        scene.current?.jump(step)
      } else {
        scene.current?.go(step)
      }
      setAt(step)
    }, STEP_MS)
    return () => clearInterval(timer)
  }, [isReplaying, last, scene])

  const step = steps[at]
  const arrow =
    'grid size-[52px] shrink-0 cursor-pointer place-items-center border-0 bg-raised text-ink hover:bg-line disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <section
      aria-label={t.tabs.route}
      className="relative mx-[calc(50%-50vw)] flex flex-col bg-ground lg:h-[800px]"
    >
      <div className="h-[520px] bg-[#24204a] lg:absolute lg:inset-0 lg:h-full">
        <canvas
          aria-label={t.route.scene}
          className="block size-full cursor-grab touch-pan-y opacity-0 active:cursor-grabbing"
          onKeyDown={(event) => {
            const move = {
              ArrowUp: 1,
              ArrowRight: 1,
              ArrowDown: -1,
              ArrowLeft: -1,
            }[event.key]
            if (move) {
              event.preventDefault()
              go(at + move)
            }
          }}
          ref={canvas}
          role="img"
          tabIndex={0}
        />
      </div>
      <div className="flex w-full flex-col gap-[18px] px-5 pt-4 lg:absolute lg:top-10 lg:left-14 lg:w-[400px] lg:gap-[22px] lg:bg-surface lg:p-6">
        <div
          aria-live={isReplaying ? 'off' : 'polite'}
          className="flex min-h-[190px] flex-col gap-3.5 max-lg:order-1"
        >
          {step ? (
            <Played step={step} total={steps.length} />
          ) : (
            <ToPlay number={steps.length + 1} run={run} />
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <button
            aria-label={t.route.previous}
            className={arrow}
            disabled={at === 0}
            onClick={() => go(at - 1)}
            type="button"
          >
            <ArrowLeft aria-hidden />
          </button>
          <Button
            className="flex-1 lg:px-4"
            disabled={steps.length === 0}
            onClick={replay}
          >
            <Play aria-hidden />
            {t.route.replay}
          </Button>
          <button
            aria-label={t.route.next}
            className={arrow}
            disabled={at === last}
            onClick={() => go(at + 1)}
            type="button"
          >
            <ArrowRight aria-hidden />
          </button>
        </div>
        <span className="text-muted text-sm max-lg:order-2">
          <span className="lg:hidden">{t.route.swipe}</span>
          <span className="max-lg:hidden">{t.route.drag}</span>
        </span>
      </div>
      <div className="absolute inset-x-14 bottom-7 bg-ground p-1 max-lg:hidden">
        <Strip
          at={at}
          hiddenFrom={isReplaying ? at : last}
          last={last}
          onPick={go}
          steps={steps}
        />
      </div>
    </section>
  )
}

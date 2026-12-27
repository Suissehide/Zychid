import { useQuery } from '@tanstack/react-query'
import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { isCalm } from '@zychid/ui/motion'
import { queries } from '@zychid/ui/site/api'
import { HEROES, useChampions } from '@zychid/ui/site/champions'
import { ArrowLeft, ArrowRight, Flag, Play, Skull } from 'lucide-react'
import { type RefObject, useEffect, useMemo, useRef, useState } from 'react'

import type { Run } from '../api'
import { useLanguage } from '../i18n'
import { routeOf, type Step } from '../route'
import { loadScene } from '../scene'
import type { RouteScene } from '../vendor/nuzroute.js'
import { Effects, Result, Score } from './games'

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
          <li className="w-22 min-w-12" key={game.matchId}>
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
        <li className="w-22 min-w-12">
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

/** Visages cadrés à la main dans les grandes images, comme sur les maquettes. */
const FACES: Record<number, { x: number; y: number; c: number }> = {
  [HEROES.ahri]: { x: 722, y: 165, c: 250 },
  [HEROES.garen]: { x: 972, y: 222, c: 290 },
  [HEROES.jinx]: { x: 795, y: 155, c: 220 },
  [HEROES.lux]: { x: 742, y: 192, c: 240 },
  [HEROES.yasuo]: { x: 945, y: 232, c: 240 },
}
/** Les autres images sont centrées sur le champion. */
const CENTERED = { x: 640, y: 220, c: 300 }

const WIDE = { shift: -0.12, lift: 0.03 }
const NARROW = { yaw: 0.36, fov: 40, dist: 46, ahead: 3, sm: 1024, dens: 0.75 }

/** Le décor en 3D. Sans lui, les étapes et les détails suffisent. */
function Scene({
  steps,
  last,
  start,
  scene,
  onStep,
  onGrab,
  onMove,
}: {
  steps: Step[]
  last: number
  start: number
  scene: RefObject<RouteScene | null>
  onStep: (index: number) => void
  onGrab: () => void
  onMove: (by: number) => void
}) {
  const { t } = useLanguage()
  const { name, art } = useChampions()
  const canvas = useRef<HTMLCanvasElement>(null)
  const latest = useRef({ onStep, onGrab })
  useEffect(() => {
    latest.current = { onStep, onGrab }
  })
  // Un canevas ne sert qu'une fois : tout changement passe par la clé du composant.
  // biome-ignore lint/correctness/useExhaustiveDependencies: voir au-dessus
  useEffect(() => {
    const element = canvas.current
    let isGone = false
    loadScene()
      .then((NuzRoute) => {
        if (isGone || !element) {
          return
        }
        scene.current = NuzRoute.mount(element, {
          ...(matchMedia('(min-width: 1024px)').matches ? WIDE : NARROW),
          games: steps.map(({ game }) => ({
            r: game.win ? 'v' : 'd',
            c: name(game.championId),
            k: `${game.kills}/${game.deaths}/${game.assists}`,
          })),
          img: Object.fromEntries(
            steps.map(({ game: { championId } }) => [
              name(championId),
              {
                src: art(championId).image ?? '',
                ...(FACES[championId] ?? CENTERED),
              },
            ]),
          ),
          next: t.route.toPlay,
          start,
          onstep: (index) => latest.current.onStep(index),
          ongrab: () => latest.current.onGrab(),
          onready: () => {
            element.style.opacity = '1'
          },
        })
        scene.current.fog(last, true)
      })
      // Appareil sans 3D, ou décor pas chargé.
      .catch(() => undefined)
    return () => {
      isGone = true
      scene.current?.destroy()
      scene.current = null
    }
  }, [])
  return (
    <canvas
      aria-label={t.route.scene}
      className="block size-full cursor-grab touch-pan-y opacity-0 transition-opacity active:cursor-grabbing"
      onKeyDown={(event) => {
        const by = {
          ArrowUp: 1,
          ArrowRight: 1,
          ArrowDown: -1,
          ArrowLeft: -1,
        }[event.key]
        if (by) {
          event.preventDefault()
          onMove(by)
        }
      }}
      ref={canvas}
      role="img"
      tabIndex={0}
    />
  )
}

/** Le run vu du dessus : une étape par partie, et le brouillard après. */
export function Route({ run }: { run: Run }) {
  const { t, locale } = useLanguage()
  const { tile } = useChampions()
  // Le décor porte les noms et les visages : on les attend pour ne le poser qu'une fois.
  const { isPending } = useQuery(queries.champions)
  // Relu toutes les minutes : tant que rien n'a changé, le décor reste en place.
  const played = JSON.stringify([run.history, run.endedAt, run.starters])
  // biome-ignore lint/correctness/useExhaustiveDependencies: voir au-dessus
  const { steps, last } = useMemo(() => routeOf(run), [played])
  const [at, setAt] = useState(Math.max(0, steps.length - 1))
  const [isReplaying, setReplaying] = useState(false)
  const scene = useRef<RouteScene>(null)
  // Étape visée : le décor en traverse d'autres avant d'y arriver, on les ignore.
  const aim = useRef<number>(null)

  const show = (index: number, isInstant = isCalm()) => {
    aim.current = index
    setAt(index)
    if (isInstant) {
      scene.current?.jump(index)
    } else {
      scene.current?.go(index)
    }
  }
  const stop = () => {
    setReplaying(false)
    scene.current?.fog(last)
  }
  const go = (index: number) => {
    stop()
    show(Math.max(0, Math.min(last, index)))
  }
  const replay = () => {
    setReplaying(true)
    scene.current?.fog(0, true)
    show(0, true)
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: show ne lit que des refs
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
      show(step)
    }, STEP_MS)
    return () => clearInterval(timer)
  }, [isReplaying, last])

  const step = steps[at]
  const arrow =
    'grid size-[52px] shrink-0 cursor-pointer place-items-center border-0 bg-raised text-ink hover:bg-line disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <section
      aria-label={t.tabs.route}
      className="relative mx-[calc(50%-50vw)] flex flex-col bg-ground lg:h-[800px]"
    >
      <div className="h-[520px] bg-[#24204a] lg:absolute lg:inset-0 lg:h-full">
        {!isPending && (
          <Scene
            key={`${locale} ${tile(run.starters[0] ?? 0)} ${played}`}
            last={last}
            onGrab={() => {
              aim.current = null
              if (isReplaying) {
                stop()
              }
            }}
            onMove={(by) => go(at + by)}
            onStep={(index) => {
              if (aim.current === null) {
                setAt(Math.min(last, index))
              } else if (aim.current === index) {
                aim.current = null
              }
            }}
            scene={scene}
            start={at}
            steps={steps}
          />
        )}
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
      <div className="absolute bottom-7 left-14 max-w-[calc(100%-7rem)] bg-ground p-1 max-lg:hidden">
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

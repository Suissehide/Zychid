import { ChampionImage } from '@zychid/ui/champion'
import { useChampions } from '@zychid/ui/site/champions'
import { type Ref, useImperativeHandle, useLayoutEffect, useRef } from 'react'

const START = 7
const STOP = 35
const CARDS = 50
const OUT = 'cubic-bezier(.1,.7,.16,1)'

export const isCalm = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches

/** Quatre façons d'arriver sur le même champion, déjà tiré par le serveur. */
function frames(stop: number, card: number, gap: number): [number, Keyframe[]] {
  const at = (index: number, extra = 0) =>
    `translateX(${-(index * (card + gap) + card / 2) - extra}px)`
  const from = { transform: at(START), offset: 0, easing: OUT }
  const end = { transform: at(stop), offset: 1 }
  const hold = (
    transform: string,
    [arrive, leave]: [number, number],
    easing: string,
  ) => [
    { transform, offset: arrive, easing: 'linear' },
    { transform, offset: leave, easing },
  ]
  const ways: [number, Keyframe[]][] = [
    // Dépasse, puis revient.
    [
      6900,
      [
        from,
        ...hold(
          at(stop, card * 0.7 + gap),
          [0.8, 0.85],
          'cubic-bezier(.5,0,.2,1)',
        ),
        end,
      ],
    ],
    // S'arrête tout au bord.
    [
      7200,
      [
        { ...from, easing: 'cubic-bezier(.08,.72,.1,1)' },
        ...hold(at(stop, card / 2 - 6), [0.83, 0.95], 'ease-out'),
        end,
      ],
    ],
    // Faux arrêt sur le voisin.
    [
      6900,
      [
        from,
        ...hold(at(stop - 1), [0.74, 0.86], 'cubic-bezier(.6,0,.2,1)'),
        end,
      ],
    ],
    [5400, [from, end]],
  ]
  return ways[Math.floor(Math.random() * ways.length)] as [number, Keyframe[]]
}

export interface ReelHandle {
  /** Finit une fois arrêté sur ce champion. */
  spin: (winner: number) => Promise<void>
}

export function Reel({
  champions,
  winner,
  ref,
}: {
  champions: number[]
  /** Déjà connu : la roulette est affichée arrêtée. */
  winner?: number | null
  ref?: Ref<ReelHandle>
}) {
  const { name, tile } = useChampions()
  const track = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLSpanElement>(null)
  const bottom = useRef<HTMLSpanElement>(null)
  const running = useRef<Animation>(null)
  const stopOf = (id: number) =>
    STOP +
    ((((champions.indexOf(id) - STOP) % champions.length) + champions.length) %
      champions.length)
  const cards = Array.from({ length: CARDS }, (_, index) => ({
    index,
    id: champions[index % champions.length] ?? 0,
  }))
  const rest = winner ? stopOf(winner) : START

  // Une fois le gagnant affiché, sa place suit la largeur de l'écran.
  useLayoutEffect(() => {
    if (winner) {
      running.current?.cancel()
    }
    return () => running.current?.cancel()
  }, [winner])

  useImperativeHandle(ref, () => ({
    spin: async (id) => {
      const reel = track.current
      const [first, second] = reel?.children ?? []
      if (!(reel && first && second) || isCalm()) {
        return
      }
      const card = (first as HTMLElement).offsetWidth
      const step =
        (second as HTMLElement).offsetLeft - (first as HTMLElement).offsetLeft
      const [duration, keyframes] = frames(stopOf(id), card, step - card)
      let lit = -1
      const light = (index: number) => {
        if (index === lit) {
          return
        }
        reel.children[lit]?.removeAttribute('data-on')
        reel.children[index]?.setAttribute('data-on', '')
        lit = index
        for (const pointer of [top.current, bottom.current]) {
          pointer?.animate(
            [{ transform: 'translateX(5px)' }, { transform: 'none' }],
            { duration: 110 },
          )
        }
      }
      reel.removeAttribute('data-done')
      for (const child of reel.children) {
        child.removeAttribute('data-on')
      }
      const animation = reel.animate(keyframes, { duration, fill: 'forwards' })
      running.current = animation
      let frame = 0
      const look = () => {
        const x = new DOMMatrix(getComputedStyle(reel).transform).m41
        light(Math.floor((-x + (step - card) / 2) / step))
        frame = requestAnimationFrame(look)
      }
      look()
      await animation.finished.catch(() => undefined)
      cancelAnimationFrame(frame)
      reel.children[lit]?.removeAttribute('data-on')
    },
  }))

  const pointer =
    'absolute left-1/2 z-10 -ml-4 border-x-16 border-x-transparent'
  return (
    <div
      aria-hidden
      className="reel relative overflow-hidden bg-surface py-[26px]"
    >
      <span
        className={`${pointer} top-0 border-t-20 border-t-primary`}
        ref={top}
      />
      <div
        className="reel-track relative left-1/2 flex w-max gap-(--gap)"
        data-done={winner ? '' : undefined}
        ref={track}
        style={{
          transform: `translateX(calc(${-rest} * (var(--card) + var(--gap)) - var(--card) / 2))`,
        }}
      >
        {cards.map(({ index, id }) => (
          <span
            className="reel-card flex w-(--card) shrink-0 flex-col"
            data-on={winner && index === rest ? '' : undefined}
            key={index}
          >
            <ChampionImage
              className="h-[160px] w-full lg:h-[241px]"
              initials={0.4}
              name={name(id)}
              src={tile(id)}
            />
            <span
              className="reel-name display grid h-[46px] place-items-center whitespace-nowrap bg-raised leading-none lg:h-[69px]"
              style={{
                fontSize: `calc(var(--card) * ${Math.min(0.2, 1.5 / name(id).length)})`,
              }}
            >
              {name(id)}
            </span>
          </span>
        ))}
      </div>
      <span className="pointer-events-none absolute inset-y-[22px] left-1/2 -ml-[calc(var(--card)/2+4px)] w-[calc(var(--card)+8px)] border-4 border-primary" />
      <span
        className={`${pointer} bottom-0 border-b-20 border-b-primary`}
        ref={bottom}
      />
    </div>
  )
}

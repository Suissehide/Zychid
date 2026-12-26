import { DoorOpen, Lock } from 'lucide-react'
import { type CSSProperties, type ReactNode, useState } from 'react'

import { cn } from './cn'

export type PortraitState = 'alive' | 'danger' | 'locked' | 'dead' | 'left'

const DEAD = 'grayscale opacity-80'

/** Image de champion, remplacée par ses initiales si elle manque. */
export function ChampionImage({
  name,
  src,
  className,
  style,
  initials = 0.46,
}: {
  name: string
  src?: string
  className?: string
  style?: CSSProperties
  /** Taille des initiales, en part de la largeur. */
  initials?: number
}) {
  const [failed, setFailed] = useState<string>()
  return (
    <span
      className={cn('block overflow-hidden bg-line', className)}
      style={{ containerType: 'inline-size', ...style }}
    >
      {src && failed !== src ? (
        <img
          alt=""
          className="size-full object-cover"
          onError={() => setFailed(src)}
          src={src}
        />
      ) : (
        <span
          aria-hidden
          className="display grid size-full place-items-center text-ink leading-none"
          style={{ fontSize: `${initials * 100}cqw` }}
        >
          {name.slice(0, 2)}
        </span>
      )}
    </span>
  )
}

export function ChampionPortrait({
  name,
  src,
  size = 76,
  state = 'alive',
  label,
}: {
  name: string
  src?: string
  size?: number
  state?: PortraitState
  /** À donner quand le nom n'est pas écrit à côté. */
  label?: string
}) {
  const image = <ChampionImage className="size-full" name={name} src={src} />
  const lock = size >= 76 ? 28 : size >= 56 ? 20 : 14
  const band = Math.round(size * 0.48)
  return (
    <span
      className={cn(
        'relative block shrink-0 overflow-hidden',
        state === 'left' && 'border-2 border-muted border-dashed',
      )}
      style={{ width: size, height: size }}
      {...(label
        ? { role: 'img', 'aria-label': label, title: label }
        : { 'aria-hidden': true })}
    >
      {(state === 'alive' || state === 'danger') && image}
      {state === 'danger' && (
        <span
          className="absolute inset-0 border-alert"
          style={{ borderWidth: size >= 76 ? 4 : 3 }}
        />
      )}
      {state === 'locked' && (
        <>
          <span className={cn('block size-full', DEAD)}>{image}</span>
          <span
            className="absolute right-0 bottom-0 grid place-items-center bg-ink text-ground"
            style={{ width: lock, height: lock }}
          >
            <Lock size={Math.round(lock * 0.65)} />
          </span>
        </>
      )}
      {state === 'dead' && (
        <>
          <span className={cn('block size-full', DEAD)}>{image}</span>
          <KoBand height={band} />
        </>
      )}
      {state === 'left' && (
        <>
          <span
            className={cn(
              'absolute inset-y-0 right-0 w-1/2 overflow-hidden',
              DEAD,
            )}
          >
            <span
              className="block h-full"
              style={{ width: size, marginLeft: -size / 4 }}
            >
              {image}
            </span>
          </span>
          <span className="absolute inset-y-0 left-0 grid w-1/2 place-items-center">
            <DoorOpen size={Math.max(12, Math.round(size * 0.27))} />
          </span>
        </>
      )}
    </span>
  )
}

const KoBand = ({ height }: { height: number }) => (
  <span
    className="absolute inset-x-0 bottom-0 grid place-items-center bg-muted text-ground"
    style={{ height }}
  >
    <span
      className="display leading-none"
      style={{ fontSize: Math.round(height * 0.96) }}
    >
      K.O.
    </span>
  </span>
)

const FLATS = {
  primary: 'var(--color-primary)',
  alert: 'var(--color-alert)',
  muted: 'var(--color-muted)',
  ground: 'var(--color-ground)',
  surface: 'var(--color-surface)',
  ink: 'var(--color-ink)',
}

/** Grand panneau : image d'un côté, aplat de l'autre, séparés par une diagonale. */
export function Versus({
  image,
  focus,
  tone,
  width = '53%',
  height = 300,
  imageHeight = 236,
  className,
  children,
}: {
  image?: string
  /** Partie de l'image à garder, comme object-position. */
  focus?: string
  tone: keyof typeof FLATS
  /** Largeur de l'image sur grand écran. */
  width?: string
  height?: number
  /** Hauteur de l'image sur téléphone. */
  imageHeight?: number
  className?: string
  children: ReactNode
}) {
  const isFlat = tone !== 'ground' && tone !== 'surface'
  const style = {
    '--flat': FLATS[tone],
    '--image-w': width,
    '--panel-h': `${height}px`,
    '--image-h': `${imageHeight}px`,
  } as CSSProperties
  return (
    <div className="versus" style={style}>
      <div className="versus-frame">
        {image ? (
          <img
            alt=""
            className="versus-image"
            src={image}
            style={{ objectPosition: focus }}
          />
        ) : (
          <span className="versus-image bg-line" />
        )}
        <div className="versus-flat" />
        <div
          className={cn(
            'versus-content',
            isFlat ? 'on-flat text-ground' : 'text-ink',
            className,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

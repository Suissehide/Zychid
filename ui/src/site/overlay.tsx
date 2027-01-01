import {
  type QueryKey,
  type UseQueryOptions,
  useQuery,
} from '@tanstack/react-query'
import { MonitorPlay } from 'lucide-react'
import { type CSSProperties, type ReactNode, useState } from 'react'

import { Button } from '../button'
import { Banner, CopyField, Dialog } from '../feedback'
import { Radio } from '../field'
import { SectionTitle } from '../layout'
import { ApiError, queries } from './api'
import { HEROES, useChampions } from './champions'
import { useLanguage } from './language'
import { type Format, overlayUrl } from './overlay-page'

/** Largeur et hauteur à donner à la source dans OBS. */
export type Sizes = Record<Format, [width: number, height: number]>

const MINUTE = 60_000

/**
 * La page lue par OBS, ouverte des heures sans personne pour la recharger : elle
 * réessaie toute seule, et rien ne s'affiche à l'antenne pendant une panne.
 */
export function OverlayPage<T, K extends QueryKey>({
  query,
  children,
}: {
  query: UseQueryOptions<T, Error, T, K>
  children: (data: T) => ReactNode
}) {
  const { t } = useLanguage()
  const { data, error } = useQuery({
    ...query,
    refetchInterval: MINUTE,
    refetchIntervalInBackground: true,
  })
  // Sans les noms et les images, il faut réessayer aussi.
  useQuery({
    ...queries.champions,
    refetchInterval: ({ state }) => (state.data ? false : MINUTE),
  })
  if (error instanceof ApiError && error.status < 429) {
    return (
      <div className="w-[420px]">
        <Banner title={t.overlay.gone} tone="error">
          {t.overlay.goneText}
        </Banner>
      </div>
    )
  }
  return data === undefined ? null : children(data)
}

/** L'incrustation en petit, sur une image de jeu : on voit ce qui est transparent. */
function Preview({
  size: [width, height],
  children,
}: {
  size: Sizes[Format]
  children: ReactNode
}) {
  const { art } = useChampions()
  const { image, focus } = art(HEROES.ashe)
  return (
    <div
      aria-hidden
      className="relative bg-line bg-cover p-3"
      inert
      style={{
        backgroundImage: image && `url(${image})`,
        backgroundPosition: focus,
      }}
    >
      <div
        className="overlay-preview mx-auto"
        style={
          {
            '--w': `${width}px`,
            maxWidth: width,
            aspectRatio: `${width} / ${height}`,
            // Une colonne prendrait tout l'écran.
            ...(height > width && { width: '60%' }),
          } as CSSProperties
        }
      >
        <div style={{ width, height }}>{children}</div>
      </div>
    </div>
  )
}

/** Dans un run ou un défi : le lien à coller dans OBS, et à quoi ça ressemble. */
export function OverlaySettings({
  subject,
  text,
  overlayKey,
  sizes,
  children,
}: {
  /** Le nom du défi ou du run. */
  subject: string
  text: string
  overlayKey: string
  sizes: Sizes
  children: (format: Format) => ReactNode
}) {
  const { t, locale } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const [format, setFormat] = useState<Format>('bandeau')
  const size = sizes[format]
  return (
    <section className="flex flex-col items-start gap-3.5">
      <SectionTitle>{t.overlay.title}</SectionTitle>
      <p className="m-0 text-muted text-nav">{text}</p>
      <Button onClick={() => setIsOpen(true)} variant="secondary">
        <MonitorPlay aria-hidden />
        {t.overlay.open}
      </Button>
      <Dialog
        close={t.close}
        isDrawer
        onClose={() => setIsOpen(false)}
        open={isOpen}
        title={t.overlay.title}
      >
        <span className="-mt-1.5 font-semibold text-muted text-nav">
          {subject}
        </span>
        <fieldset className="m-0 flex flex-wrap gap-x-7 border-0 p-0">
          <legend className="sr-only">{t.overlay.format}</legend>
          {(['bandeau', 'colonne'] as const).map((one) => (
            <Radio
              checked={one === format}
              key={one}
              label={t.overlay.formats[one]}
              name="format"
              onChange={() => setFormat(one)}
            />
          ))}
        </fieldset>
        <Preview size={size}>{children(format)}</Preview>
        <CopyField
          key={format}
          label={t.overlay.link}
          labels={t.copy}
          value={overlayUrl(overlayKey, format, locale)}
        />
        <span className="text-muted text-sm">{t.overlay.secret}</span>
        <ol className="m-0 mt-2 flex list-none flex-col gap-2.5 p-0">
          {t.overlay.steps(...size).map((step, index) => (
            <li className="flex gap-3 text-nav" key={step}>
              <span
                aria-hidden
                className="num size-7 shrink-0 bg-raised text-center text-[22px] leading-7"
              >
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      </Dialog>
    </section>
  )
}

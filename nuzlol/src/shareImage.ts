import { useLanguage } from './i18n'
import { SKULL } from './logo'

const WIDTH = 1200
const HEIGHT = 630
/** Bas de la diagonale. */
const SLANT = 656
const INK = '#14111F'
const DISPLAY = '900 1px "Big Shoulders Display"'
const NUMBER = '700 1px "Barlow Condensed"'
const TEXT = '600 1px Barlow'

interface ShareImage {
  name: string
  by: string
  summary: string
  figures: [number, string][]
  last?: { label: string; name: string; image?: string; focus: string }
}

/** Textes de l'image, dans la langue du joueur. */
export function useShareImage() {
  const { t } = useLanguage()
  return (run: {
    name: string
    by: string
    games: number
    wins: number
    captures: number
    fallen: number
    last?: { name: string; image?: string; focus: string }
  }): ShareImage => ({
    name: run.name,
    by: t.runs.by(run.by),
    summary: t.run.summary(run.games, run.fallen),
    figures: [
      [run.wins, t.wins(run.wins)],
      [run.captures, t.captures(run.captures)],
    ],
    last: run.last && { ...run.last, label: t.run.lastFallen },
  })
}

const loadImage = async (src: string) => {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  // Le paramètre évite la copie déjà en cache, reçue sans autorisation de lecture.
  image.src = `${src}?partage`
  await image.decode()
  return image
}

/** Image à partager d'un run fini, dessinée dans le navigateur. */
export async function drawShareImage(run: ShareImage) {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Canvas indisponible')
  }
  const [picture] = await Promise.all([
    run.last?.image ? loadImage(run.last.image).catch(() => null) : null,
    ...[DISPLAY, NUMBER, TEXT].map((font) => document.fonts.load(font)),
  ])

  /** Écrit un texte, réduit s'il dépasse la largeur donnée. */
  const write = (
    text: string,
    font: string,
    size: number,
    x: number,
    y: number,
    width = 600,
  ) => {
    context.font = font.replace('1px', `${size}px`)
    const fit = Math.min(1, width / context.measureText(text).width)
    context.font = font.replace('1px', `${size * fit}px`)
    context.fillText(text, x, y)
    return context.measureText(text).width
  }

  context.fillStyle = '#463C66'
  context.fillRect(0, 0, WIDTH, HEIGHT)
  if (picture) {
    const width = (picture.width * HEIGHT) / picture.height
    const focus = Number.parseFloat(run.last?.focus ?? '50') / 100
    context.filter = 'grayscale(1)'
    context.drawImage(
      picture,
      SLANT + (WIDTH - SLANT - width) * focus,
      0,
      width,
      HEIGHT,
    )
    context.filter = 'none'
  }

  context.fillStyle = '#F2EE3C'
  context.fill(new Path2D(`M0 0H790L${SLANT} ${HEIGHT}H0z`))
  context.fillStyle = INK
  const logo = write('NUZL', DISPLAY, 58, 52, 88)
  context.save()
  context.translate(54 + logo, 44)
  context.scale(34 / 36, 46 / 48)
  context.translate(-5.48, -1.71)
  context.scale(1.957, 2.143)
  context.strokeStyle = INK
  context.lineJoin = 'round'
  context.lineWidth = 2.4
  context.stroke(new Path2D(SKULL.outline))
  context.lineWidth = 2
  context.stroke(new Path2D(SKULL.nose))
  context.fill(new Path2D(`${SKULL.nose}${SKULL.eyes}`))
  context.restore()
  write('L', DISPLAY, 58, 91 + logo, 88)
  context.textAlign = 'right'
  write(run.by, TEXT, 28, 690, 80, 400)
  context.textAlign = 'left'
  write(run.name.toUpperCase(), DISPLAY, 220, 52, 324, 620)
  write(run.summary, TEXT, 32, 52, 384)
  run.figures.forEach(([value, label], index) => {
    write(String(value), NUMBER, 120, 52 + index * 190, 536, 170)
    write(label, TEXT, 30, 52 + index * 190, 584, 170)
  })

  if (run.last) {
    context.fillStyle = '#B3AACB'
    context.fillRect(930, 450, 270, 140)
    context.fillStyle = INK
    write(run.last.label, TEXT, 24, 958, 486, 214)
    write(run.last.name.toUpperCase(), DISPLAY, 90, 958, 566, 214)
  }

  return canvas
}

export async function saveShareImage(run: ShareImage) {
  const canvas = await drawShareImage(run)
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done))
  if (!blob) {
    throw new Error('Image impossible à créer')
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `nuzlol-${run.name}.png`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

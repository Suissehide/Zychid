const FOLDER = '/incrustation/'

/** La page ouverte dans OBS : sans menu, et transparente (voir index.html). */
export const isOverlay = location.pathname.startsWith(FOLDER)

/** Le bandeau par défaut. */
export type Format = 'bandeau' | 'colonne'

export const overlaySearch = (
  search: Record<string, unknown>,
): { format?: 'colonne'; langue?: string } => ({
  format: search.format === 'colonne' ? 'colonne' : undefined,
  langue: typeof search.langue === 'string' ? search.langue : undefined,
})

export const overlayUrl = (key: string, format: Format, locale: string) => {
  const search = new URLSearchParams({
    ...(format === 'colonne' && { format }),
    langue: locale,
  })
  return `${location.origin}${FOLDER}${key}?${search}`
}

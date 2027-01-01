/** Les sites, dans l'ordre de la page et de leurs ports locaux (4390, 4391…). */
export const SITES = ['nuzlol', 'elorace'] as const
export type Site = (typeof SITES)[number]

/**
 * Adresse d'un site, déduite de celle de l'accueil : zychid.domaine ou domaine
 * donnent site.domaine. Sur localhost, les sites suivent le port de l'accueil.
 */
export function siteUrl(site: Site, from: string) {
  const url = new URL('/', from)
  if (url.hostname === 'localhost') {
    url.port = String(Number(url.port) + 1 + SITES.indexOf(site))
  } else {
    url.hostname = `${site}.${url.hostname.replace(/^zychid\./, '')}`
  }
  return url.href
}

/** Lecture des paramètres d'adresse, saisis par n'importe qui. */
export const text = (value: unknown) =>
  typeof value === 'string' ? value : undefined

/** Une adresse interne, jamais un autre site. */
export const internal = (value: unknown) => {
  const path = text(value)
  return path?.startsWith('/') && !/^\/[/\\]/.test(path) ? path : undefined
}
export const withReturn = (
  search: Record<string, unknown>,
): { retour?: string } => ({
  retour: internal(search.retour),
})

export const resetSearch = (
  search: Record<string, unknown>,
): { jeton?: string } => ({ jeton: text(search.jeton) })

export const loginSearch = (
  search: Record<string, unknown>,
): { erreur?: string; invitation?: string; retour?: string } => ({
  erreur: text(search.erreur),
  invitation: text(search.invitation),
  ...withReturn(search),
})

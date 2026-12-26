const TTL = 6 * 60 * 60 * 1000

/** Relit la liste toutes les 6 heures, et garde l'ancienne si Riot ne répond pas. */
export function createCache<T>(read: () => Promise<T>) {
  let cached: { list: T; at: number } | undefined
  let pending: Promise<T> | undefined
  return () => {
    if (cached && Date.now() - cached.at < TTL) {
      return Promise.resolve(cached.list)
    }
    pending ??= read()
      .then((list) => {
        cached = { list, at: Date.now() }
        return list
      })
      .catch((error) => {
        if (cached) {
          return cached.list
        }
        throw error
      })
      .finally(() => {
        pending = undefined
      })
    return pending
  }
}

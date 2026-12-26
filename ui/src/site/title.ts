import { useEffect } from 'react'

import { useLanguage } from './language'

/** Titre de l'onglet. Sans texte, la page affichée à l'intérieur donne le sien. */
export function useTitle(title?: string) {
  const { site } = useLanguage().t
  useEffect(() => {
    if (!title) {
      return
    }
    document.title = `${title} – ${site}`
    return () => {
      document.title = site
    }
  }, [title, site])
}

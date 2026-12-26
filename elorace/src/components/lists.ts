import { useLanguage } from '../i18n'

/** Des noms mis bout à bout : « Mira, Sacha et Jade ». */
export function useLists() {
  const language = useLanguage()
  const format = new Intl.ListFormat(language.locale)
  return {
    ...language,
    list: (rows: { displayName: string }[]) =>
      format.format(rows.map(({ displayName }) => displayName)),
  }
}

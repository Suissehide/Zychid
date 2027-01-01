import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {
  ApiError,
  api,
  isLocale,
  type Locale,
  queries,
  queryClient,
  useMe,
} from './api'
import { isOverlay } from './overlay-page'
import type { CommonTexts } from './texts'

const KEY = 'langue'
const guess = (): Locale => {
  const wanted = [
    // OBS n'a ni compte ni choix gardé : le lien de l'incrustation dit la langue.
    (isOverlay && new URLSearchParams(location.search).get('langue')) || '',
    localStorage.getItem(KEY) ?? '',
    ...navigator.languages.map((language) => language.slice(0, 2)),
  ]
  return wanted.find(isLocale) ?? 'en'
}

const UNITS = [
  ['day', 86_400],
  ['hour', 3600],
  ['minute', 60],
] as const

const createLanguage = <T extends CommonTexts>(
  locale: Locale,
  texts: Record<Locale, T>,
) => {
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' })
  const time = new Intl.DateTimeFormat(locale, { timeStyle: 'short' })
  const full = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
  const decimal = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
  const percent = new Intl.NumberFormat(locale, { style: 'percent' })
  const t = texts[locale]
  return {
    locale,
    t,
    decimal: (value: number) => decimal.format(value),
    percent: (value: number) => percent.format(value),
    day: (date: string) => day.format(new Date(date)),
    time: (date: string) => time.format(new Date(date)),
    dateTime: (date: string) => full.format(new Date(date)),
    ago: (date: string) => {
      const seconds = (Date.now() - new Date(date).getTime()) / 1000
      const [unit, size] = UNITS.find(([, length]) => seconds >= length) ?? []
      return unit && size
        ? relative.format(-Math.floor(seconds / size), unit)
        : t.justNow
    },
    errorText: (error: unknown) => {
      const known: Record<string, string> = t.errors
      return (
        (error instanceof ApiError && known[error.code]) || t.errors.interne
      )
    },
  }
}

type Language<T extends CommonTexts> = ReturnType<typeof createLanguage<T>> & {
  setLocale: (locale: Locale) => void
}
const Context = createContext<Language<CommonTexts> | null>(null)

export function LanguageProvider({
  texts,
  children,
}: {
  texts: Record<Locale, CommonTexts>
  children: ReactNode
}) {
  const me = useMe()
  const [chosen, setChosen] = useState(guess)
  const locale = me?.locale ?? chosen
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])
  const value = useMemo(
    () => ({
      ...createLanguage(locale, texts),
      setLocale: (next: Locale) => {
        localStorage.setItem(KEY, next)
        setChosen(next)
        if (me) {
          queryClient.setQueryData(queries.me.queryKey, { ...me, locale: next })
          api('/me', 'PATCH', { locale: next }).catch(() => undefined)
        }
      },
    }),
    [locale, me, texts],
  )
  return <Context value={value}>{children}</Context>
}

/** Chaque site précise le type de ses propres textes. */
export function useLanguage<T extends CommonTexts = CommonTexts>() {
  const language = useContext(Context) as Language<T> | null
  if (!language) {
    throw new Error('LanguageProvider manquant')
  }
  return language
}

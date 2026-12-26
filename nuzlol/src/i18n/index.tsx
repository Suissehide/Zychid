import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { ApiError, api, type Locale, queries, queryClient, useMe } from '../api'
import { en } from './en'
import { fr } from './fr'

const KEY = 'langue'
const guess = (): Locale => {
  const saved = localStorage.getItem(KEY)
  if (saved === 'fr' || saved === 'en') {
    return saved
  }
  return navigator.language.startsWith('fr') ? 'fr' : 'en'
}

const UNITS = [
  ['day', 86_400],
  ['hour', 3600],
  ['minute', 60],
] as const

const createLanguage = (locale: Locale) => {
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
  const t = locale === 'fr' ? fr : en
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

type Language = ReturnType<typeof createLanguage> & {
  setLocale: (locale: Locale) => void
}
const Context = createContext<Language | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const me = useMe()
  const [chosen, setChosen] = useState(guess)
  const locale = me?.locale ?? chosen
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])
  const value = useMemo(
    () => ({
      ...createLanguage(locale),
      setLocale: (next: Locale) => {
        localStorage.setItem(KEY, next)
        setChosen(next)
        if (me) {
          queryClient.setQueryData(queries.me.queryKey, { ...me, locale: next })
          api('/me', 'PATCH', { locale: next }).catch(() => undefined)
        }
      },
    }),
    [locale, me],
  )
  return <Context value={value}>{children}</Context>
}

export function useLanguage() {
  const language = useContext(Context)
  if (!language) {
    throw new Error('LanguageProvider manquant')
  }
  return language
}

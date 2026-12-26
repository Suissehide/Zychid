import { useEffect, useState } from 'react'

import type { Head } from '../api'
import { useLanguage } from '../i18n'

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

/** L'heure, à la minute : les comptes à rebours et les états avancent seuls. */
export function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), MINUTE / 4)
    return () => clearInterval(timer)
  }, [])
  return now
}

/** Jours entiers d'ici à une date, zéro si elle tombe avant demain même heure. */
export const daysTo = (date: string, now: number) =>
  Math.max(0, Math.floor((new Date(date).getTime() - now) / DAY))

export function useDates() {
  const { t, locale } = useLanguage()
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' })
  const short = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
  })
  // Le français dit « 1er janvier », pas « 1 janvier ».
  const first = (text: string) =>
    locale === 'fr' ? text.replace(/^1(?= |$)/, '1er') : text
  const isSameMonth = (from: Date, to: Date) =>
    from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear()
  return {
    day: (date: string | number) => first(day.format(new Date(date))),
    short: (date: string | number) => first(short.format(new Date(date))),
    range: ({ startsAt, endsAt }: Pick<Head, 'startsAt' | 'endsAt'>) => {
      const from = new Date(startsAt)
      const to = new Date(endsAt)
      const start =
        locale === 'fr' && isSameMonth(from, to)
          ? String(from.getDate())
          : day.format(from)
      return t.time.range(first(start), first(day.format(to)))
    },
    left: (date: string, now: number) => {
      const minutes = Math.max(
        0,
        Math.floor((new Date(date).getTime() - now) / MINUTE),
      )
      return t.time.left(
        Math.floor(minutes / 1440),
        Math.floor((minutes % 1440) / 60),
        minutes % 60,
      )
    },
    /** Quelques dates réparties entre deux instants, bouts compris. */
    axis: (from: number, to: number) => {
      const days = Math.max(1, Math.round((to - from) / DAY))
      const step = days <= 8 ? Math.ceil(days / 4) : Math.ceil(days / 28) * 7
      const inner = Array.from(
        { length: Math.ceil(days / step) - 1 },
        (_, index) => from + (index + 1) * step * DAY,
      ).filter((at) => to - at > (step * DAY) / 2)
      return [from, ...inner, to].map((at) => ({
        at,
        part: (at - from) / (to - from),
        label: first(short.format(new Date(at))),
      }))
    },
  }
}

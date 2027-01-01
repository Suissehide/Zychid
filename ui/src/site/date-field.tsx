import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { Popover } from 'radix-ui'
import {
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react'

import { Button } from '../button'
import { cn } from '../cn'
import { box, Field, SelectField } from '../field'
import { useLanguage } from './language'

const MINUTES_STEP = 5
const range = (length: number) => Array.from({ length }, (_, index) => index)
const pad = (value: number) => String(value).padStart(2, '0')

/** Une date à l'heure locale, sous la forme « 2027-01-31T18:00 ». */
export const toField = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`

const daysIn = (year: number, month: number) =>
  new Date(year, month + 1, 0).getDate()

const addDays = (date: Date, days: number) => {
  const next = new Date(date)
  next.setDate(date.getDate() + days)
  return next
}

/** Le même jour d'un autre mois, ou son dernier jour s'il est plus court. */
const addMonths = (date: Date, months: number) => {
  const next = new Date(date)
  next.setDate(1)
  next.setMonth(date.getMonth() + months)
  next.setDate(
    Math.min(date.getDate(), daysIn(next.getFullYear(), next.getMonth())),
  )
  return next
}

const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()

/** Date et heure dans la langue du site : le champ du navigateur suit la sienne. */
export function DateTimeField({
  label,
  value,
  error,
  disabled,
  onChange,
}: {
  label: string
  /** À l'heure locale, comme le rend `toField`. */
  value: string
  error?: ReactNode
  disabled?: boolean
  onChange: (value: string) => void
}) {
  const { t, locale } = useLanguage()
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const date = new Date(value)
  const text = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
  const shown = locale === 'fr' ? text.replace(/^1 /, '1er ') : text
  const hour = new Intl.DateTimeFormat(locale, { hour: 'numeric' })
  const minutes = range(60 / MINUTES_STEP).map((step) => step * MINUTES_STEP)
  // Sur téléphone, le calendrier ne tient en entier que sous un champ remonté en haut.
  const makeRoom = (isOpen: boolean) => {
    if (isOpen && matchMedia('(width < 40rem)').matches) {
      trigger.current?.scrollIntoView({ block: 'start' })
    }
  }
  const change = (edit: (next: Date) => void) => {
    const next = new Date(date)
    edit(next)
    onChange(toField(next))
  }
  return (
    <Popover.Root onOpenChange={makeRoom}>
      <Field error={error} id={id} label={label}>
        <Popover.Trigger
          aria-describedby={error ? `${id}-aide` : undefined}
          aria-invalid={Boolean(error)}
          aria-label={`${label} : ${shown}`}
          className={cn(
            box,
            'flex scroll-mt-10 items-center justify-between gap-2 text-left',
            error && 'border-2 border-loss',
          )}
          disabled={disabled}
          id={id}
          ref={trigger}
        >
          {shown}
          <CalendarDays aria-hidden className="shrink-0" size={20} />
        </Popover.Trigger>
      </Field>
      <Popover.Portal>
        <Popover.Content
          align="start"
          aria-label={label}
          className="unroll z-40 flex max-h-(--radix-popover-content-available-height) w-[min(340px,calc(100vw-24px))] flex-col gap-4 overflow-y-auto border-2 border-line bg-surface p-3"
          collisionPadding={12}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            const content = event.currentTarget as HTMLElement
            content.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus()
          }}
          sideOffset={6}
        >
          <Calendar
            onChange={(day) =>
              change((next) =>
                next.setFullYear(
                  day.getFullYear(),
                  day.getMonth(),
                  day.getDate(),
                ),
              )
            }
            value={date}
          />
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label={t.date.hour}
              onChange={({ target }) =>
                change((next) => next.setHours(Number(target.value)))
              }
              value={date.getHours()}
            >
              {range(24).map((one) => (
                <option className="bg-surface text-ink" key={one} value={one}>
                  {hour.format(new Date(2027, 0, 1, one))}
                </option>
              ))}
            </SelectField>
            <SelectField
              label={t.date.minute}
              onChange={({ target }) =>
                change((next) => next.setMinutes(Number(target.value)))
              }
              value={date.getMinutes()}
            >
              {[...new Set([...minutes, date.getMinutes()])]
                .sort((a, b) => a - b)
                .map((one) => (
                  <option className="bg-surface text-ink" key={one} value={one}>
                    {pad(one)}
                  </option>
                ))}
            </SelectField>
          </div>
          <Popover.Close asChild>
            <Button block size="sm">
              {t.date.done}
            </Button>
          </Popover.Close>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

function Calendar({
  value,
  onChange,
}: {
  value: Date
  onChange: (day: Date) => void
}) {
  const { t, locale } = useLanguage()
  /** Le jour que suit le clavier ; son mois est celui affiché. */
  const [at, setAt] = useState(value)
  const grid = useRef<HTMLTableElement>(null)
  const year = at.getFullYear()
  const month = at.getMonth()
  // La semaine commence le lundi en français, le dimanche en anglais.
  const firstDay = locale === 'fr' ? 1 : 0
  const before = (new Date(year, month, 1).getDay() - firstDay + 7) % 7
  const count = daysIn(year, month)
  const weeks = range(Math.ceil((before + count) / 7)).map((week) =>
    range(7).map((column) => {
      const day = week * 7 + column - before + 1
      return day >= 1 && day <= count ? new Date(year, month, day) : null
    }),
  )
  const named = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, options)
  const weekday = named({ weekday: 'long' })
  const short = named({ weekday: 'short' })
  const full = named({ dateStyle: 'full' })
  // Le 3 janvier 2027 est un dimanche.
  const columns = range(7).map((one) => new Date(2027, 0, 3 + firstDay + one))

  const onKeyDown = (event: KeyboardEvent) => {
    const column = (at.getDay() - firstDay + 7) % 7
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(at, -1),
      ArrowRight: () => addDays(at, 1),
      ArrowUp: () => addDays(at, -7),
      ArrowDown: () => addDays(at, 7),
      Home: () => addDays(at, -column),
      End: () => addDays(at, 6 - column),
      PageUp: () => addMonths(at, -1),
      PageDown: () => addMonths(at, 1),
    }
    const move = moves[event.key]
    if (!move) {
      return
    }
    event.preventDefault()
    setAt(move())
    // Le jour visé peut être dans un mois pas encore affiché.
    requestAnimationFrame(() =>
      grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus(),
    )
  }
  const arrow =
    'grid size-11 place-items-center border-0 bg-transparent text-ink hover:bg-raised'
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <button
          aria-label={t.date.previous}
          className={arrow}
          onClick={() => setAt(addMonths(at, -1))}
          type="button"
        >
          <ChevronLeft aria-hidden size={20} />
        </button>
        <span aria-live="polite" className="font-bold first-letter:uppercase">
          {named({ month: 'long', year: 'numeric' }).format(at)}
        </span>
        <button
          aria-label={t.date.next}
          className={arrow}
          onClick={() => setAt(addMonths(at, 1))}
          type="button"
        >
          <ChevronRight aria-hidden size={20} />
        </button>
      </div>
      <table
        className="w-full table-fixed border-collapse"
        onKeyDown={onKeyDown}
        ref={grid}
      >
        <thead>
          <tr>
            {columns.map((day) => (
              <th
                abbr={weekday.format(day)}
                className="pb-1 font-semibold text-muted text-xs"
                key={day.getDay()}
                scope="col"
              >
                {short.format(day).replace('.', '')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, index) => (
            <tr key={`${year}-${month}-${index * 7}`}>
              {week.map((day, column) => {
                const isChosen = day !== null && isSameDay(day, value)
                return (
                  <td className="p-0" key={columns[column]?.getDay()}>
                    {day && (
                      <button
                        aria-current={
                          isSameDay(day, new Date()) ? 'date' : undefined
                        }
                        aria-label={full.format(day)}
                        aria-pressed={isChosen}
                        className={cn(
                          'grid h-10 w-full place-items-center border-0 font-semibold aria-[current=date]:underline aria-[current=date]:decoration-2 aria-[current=date]:underline-offset-4',
                          isChosen
                            ? 'bg-primary text-ground'
                            : 'bg-transparent text-ink hover:bg-raised',
                        )}
                        onClick={() => {
                          setAt(day)
                          onChange(day)
                        }}
                        tabIndex={isSameDay(day, at) ? 0 : -1}
                        type="button"
                      >
                        {day.getDate()}
                      </button>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

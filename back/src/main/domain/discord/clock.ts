const HOUR_MS = 60 * 60 * 1000
const QUIET_UNTIL = 9
/** La veille de la fin, à l'heure où les gens sont là. */
const EVENING = 18

export const isTimeZone = (timeZone: string) => {
  try {
    Intl.DateTimeFormat('en', { timeZone })
    return true
  } catch {
    return false
  }
}

/** Jour, compté depuis 1970, et heure sur les montres de ce fuseau. */
const localTime = (date: Date, timeZone: string) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      hourCycle: 'h23',
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, Number(value)]),
  )
  const { year = 0, month = 1, day = 1, hour = 0 } = parts
  return { day: Date.UTC(year, month - 1, day) / (24 * HOUR_MS), hour }
}

export const isNight = (now: Date, timeZone: string) =>
  localTime(now, timeZone).hour < QUIET_UNTIL

/** Le soir de la veille de la fin, si le défi n'a pas commencé le jour même. */
export function isLastEvening(
  now: Date,
  { startsAt, endsAt }: { startsAt: Date; endsAt: Date },
  timeZone: string,
) {
  const { day, hour } = localTime(now, timeZone)
  // Finir à minuit, c'est finir le jour d'avant.
  const lastDay = localTime(new Date(endsAt.getTime() - 1), timeZone).day
  return (
    day === lastDay - 1 &&
    hour >= EVENING &&
    localTime(startsAt, timeZone).day < day
  )
}

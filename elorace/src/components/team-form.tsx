import { cn } from '@zychid/ui/cn'
import { Stepper } from '@zychid/ui/field'
import { Unfold } from '@zychid/ui/motion'
import { Trash2, X } from 'lucide-react'
import { useState } from 'react'

import type { Emblem, TeamsInput } from '../api'
import { useLanguage } from '../i18n'
import {
  EMBLEMS,
  MEMBERS_MIN,
  membersMax,
  TEAMS_MAX,
  TEAMS_MIN,
} from '../teams'
import { EmblemTile } from './team'

export const TEAM_NAME_MAX = 20

const isFree = (teams: TeamsInput, emblem: Emblem) =>
  teams.list.every((team) => team.emblem !== emblem)

/** Quatre équipes de deux, déjà nommées : il n'y a plus qu'à changer les noms. */
export const startTeams = (names: string[]): TeamsInput => ({
  size: 2,
  list: EMBLEMS.slice(0, 4).map((emblem, index) => ({
    name: names[index] ?? '',
    emblem,
  })),
})

export const hasBadNames = ({ list }: TeamsInput) => {
  const names = list.map(({ name }) => name.trim().toLowerCase())
  return names.some((name) => !name) || new Set(names).size < names.length
}

/** Combien d'équipes, de combien, leurs noms et leurs emblèmes. */
export function TeamsField({
  value,
  isNew,
  tried,
  onChange,
}: {
  value: TeamsInput
  /** Création : l'organisateur part dans la première équipe. */
  isNew: boolean
  tried: boolean
  onChange: (teams: TeamsInput) => void
}) {
  const { t } = useLanguage()
  const [open, setOpen] = useState<number>()
  const { list, size } = value
  const isWrong = tried && hasBadNames(value)
  const saveList = (next: TeamsInput['list']) =>
    onChange({ list: next, size: Math.min(size, membersMax(next.length)) })
  const resize = (count: number) => {
    setOpen(undefined)
    if (count < list.length) {
      saveList(list.slice(0, count))
      return
    }
    const names = list.map(({ name }) => name)
    const emblem = EMBLEMS.find((one) => isFree(value, one))
    const name = t.teams.defaults.find((one) => !names.includes(one)) ?? ''
    if (emblem) {
      saveList([...list, { name, emblem }])
    }
  }
  const pick = (index: number, emblem: Emblem) => {
    const old = list[index]?.emblem
    setOpen(undefined)
    // Deux équipes échangent leurs emblèmes : jamais deux fois le même.
    saveList(
      list.map((team, at) => {
        if (at === index) {
          return { ...team, emblem }
        }
        return old && team.emblem === emblem ? { ...team, emblem: old } : team
      }),
    )
  }
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4 max-[360px]:grid-cols-1">
        <Stepper
          label={t.teams.title}
          labels={{ less: t.teams.fewer, more: t.teams.more }}
          max={TEAMS_MAX}
          min={TEAMS_MIN}
          onChange={resize}
          value={list.length}
        />
        <Stepper
          label={t.teams.size}
          labels={{ less: t.teams.smaller, more: t.teams.bigger }}
          max={membersMax(list.length)}
          min={MEMBERS_MIN}
          onChange={(next) => onChange({ list, size: next })}
          value={size}
        />
      </div>
      <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
        <legend className="mb-2 p-0 font-bold text-sm">{t.teams.names}</legend>
        <ul className="m-0 grid list-none grid-cols-1 gap-x-4 gap-y-3 p-0 sm:grid-cols-2">
          {list.map((team, index) => (
            <li
              className="flex min-w-0 flex-col gap-2"
              // Deux équipes n'ont jamais le même emblème.
              key={team.id ?? team.emblem}
            >
              <span className="flex items-center gap-2.5">
                <button
                  aria-expanded={open === index}
                  aria-label={t.teams.emblemOf(team.name)}
                  className="grid shrink-0 border-0 bg-transparent p-0"
                  onClick={() => setOpen(open === index ? undefined : index)}
                  type="button"
                >
                  <EmblemTile
                    className="hover:bg-line"
                    emblem={team.emblem}
                    size={50}
                  />
                </button>
                <input
                  aria-invalid={isWrong}
                  aria-label={t.teams.nameOf(index + 1)}
                  className={cn(
                    'h-[50px] w-full min-w-0 rounded-none border border-muted bg-surface px-3.5 text-base text-ink',
                    isWrong && 'border-2 border-loss',
                  )}
                  maxLength={TEAM_NAME_MAX}
                  onChange={(event) =>
                    saveList(
                      list.map((one, at) =>
                        at === index
                          ? { ...one, name: event.target.value }
                          : one,
                      ),
                    )
                  }
                  value={team.name}
                />
                <button
                  aria-label={t.teams.drop(team.name)}
                  className="grid size-11 shrink-0 place-items-center border-0 bg-transparent text-ink hover:bg-surface disabled:text-line"
                  disabled={list.length <= TEAMS_MIN}
                  onClick={() => {
                    setOpen(undefined)
                    saveList(list.filter((one) => one !== team))
                  }}
                  type="button"
                >
                  <Trash2 aria-hidden size={24} />
                </button>
              </span>
              <Unfold className="not-data-open:-mt-2" open={open === index}>
                <EmblemChoice
                  onPick={(emblem) => pick(index, emblem)}
                  value={team.emblem}
                />
              </Unfold>
            </li>
          ))}
        </ul>
        {isWrong ? (
          <span
            className="inline-flex items-center gap-1.5 font-semibold text-loss text-xs"
            role="alert"
          >
            <X aria-hidden size={15} />
            {t.teams.nameError}
          </span>
        ) : (
          <span className="text-muted text-xs">
            {t.teams.namesHint} {isNew && t.teams.first}
          </span>
        )}
      </fieldset>
    </div>
  )
}

const EmblemChoice = ({
  value,
  onPick,
}: {
  value: Emblem
  onPick: (emblem: Emblem) => void
}) => {
  const { t } = useLanguage()
  return (
    <span className="grid grid-cols-8 gap-2">
      {EMBLEMS.map((emblem) => (
        <button
          aria-label={t.teams.emblems[emblem]}
          aria-pressed={emblem === value}
          className="aspect-square border-0 bg-transparent p-0 aria-pressed:outline-3 aria-pressed:outline-primary aria-pressed:outline-offset-2"
          key={emblem}
          onClick={() => onPick(emblem)}
          title={t.teams.emblems[emblem]}
          type="button"
        >
          <EmblemTile
            className="!size-full hover:bg-line"
            emblem={emblem}
            tone={emblem === value ? 'mine' : 'plain'}
          />
        </button>
      ))}
    </span>
  )
}

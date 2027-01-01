import { CircleStop, Dices, Skull } from 'lucide-react'

import { useLanguage } from '../i18n'

const ICONS = [Dices, Dices, Skull, CircleStop]

export function RulesRecap({ starters }: { starters: number }) {
  const { t } = useLanguage()
  return (
    <ul className="m-0 list-none p-0">
      {t.steps.map(([title, text], index) => {
        const Icon = ICONS[index] ?? Dices
        return (
          <li
            className="flex items-center gap-3.5 border-line border-t-2 py-3"
            key={title}
          >
            <Icon aria-hidden size={22} />
            <span className="flex flex-col">
              <span className="font-bold text-nav">{title}</span>
              <span className="text-muted text-xs">
                {index === 0 ? t.create.recapTeam(starters) : text}
              </span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

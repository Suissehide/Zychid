import { CircleStop, Dices, Skull, UserPlus } from 'lucide-react'

import { useLanguage } from '../i18n'

const ICONS = [Dices, UserPlus, Skull, CircleStop]

export function RulesRecap() {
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
              <span className="text-muted text-xs">{text}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export const Questions = ({
  items,
}: {
  items: readonly (readonly string[])[]
}) => (
  <dl className="m-0">
    {items.map(([question, answer]) => (
      <div className="border-line border-t-2 py-4" key={question}>
        <dt className="font-bold">{question}</dt>
        <dd className="m-0 mt-1 max-w-[640px] text-muted text-nav">{answer}</dd>
      </div>
    ))}
  </dl>
)

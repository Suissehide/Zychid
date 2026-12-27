import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { cn } from '@zychid/ui/cn'
import { ArrowUp, CircleCheck, Crown, X } from 'lucide-react'
import { useState } from 'react'

import { type News, queries } from '../api'
import { useLanguage } from '../i18n'
import { Invitations } from './invitations'

/** Au-delà, une longue absence cacherait les défis. */
const SHOWN = 4
const FIRST = 3

const ICONS = {
  passed: [ArrowUp, 'text-ok'],
  lead: [Crown, 'text-ink'],
  accepted: [CircleCheck, 'text-ok'],
  declined: [X, 'text-muted'],
} as const

function useTexts() {
  const { t } = useLanguage()
  return (news: News): [title: string, text: string] => {
    const { kind, name, challenge, isTeam } = news
    const texts = {
      passed: () => [
        t.news.passed(name, isTeam),
        t.news.passedText(challenge, t.place(news.place ?? 1), isTeam),
      ],
      lead: () => [
        t.news.lead(name, news.isBack),
        t.news.leadText(challenge, news.gap),
      ],
      accepted: () => [
        t.news.accepted(name),
        t.news.acceptedText(challenge, news.players),
      ],
      declined: () => [t.news.declined(name), challenge],
    } satisfies Record<News['kind'], () => [string, string]>
    return texts[kind]()
  }
}

function NewsRow({ news }: { news: News }) {
  const { ago } = useLanguage()
  const [title, text] = useTexts()(news)
  const [Icon, color] = ICONS[news.kind]
  const when = (
    <span className="inline-block first-letter:uppercase">{ago(news.at)}</span>
  )
  return (
    <li>
      <Link
        className="group flex min-h-[68px] items-center gap-3.5 border-line border-t-2 py-2.5 text-ink no-underline"
        params={{ challengeId: news.challengeId }}
        to="/defis/$challengeId"
      >
        <span
          className={cn(
            'grid size-11 shrink-0 place-items-center bg-raised',
            color,
          )}
        >
          <Icon aria-hidden size={22} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="wrap-anywhere font-bold text-base group-hover:underline">
            {title}
          </span>
          <span className="wrap-anywhere text-muted text-xs">
            {text}
            <span className="lg:hidden">. {when}</span>
          </span>
        </span>
        <span className="shrink-0 font-semibold text-muted text-sm max-lg:hidden">
          {when}
        </span>
      </Link>
    </li>
  )
}

/** En haut de l'accueil : les invitations, puis ce qui a bougé depuis la dernière visite. */
export function WhileAway() {
  const { t } = useLanguage()
  const { data = [] } = useQuery(queries.news)
  const [isOpen, setIsOpen] = useState(false)
  const shown = isOpen || data.length <= SHOWN ? data : data.slice(0, FIRST)
  const hidden = data.length - shown.length
  return (
    <Invitations title={t.news.title}>
      {data.length > 0 && (
        <>
          <ul className="m-0 grid list-none grid-cols-1 gap-x-12 p-0 lg:grid-cols-2">
            {shown.map((news) => (
              <NewsRow key={news.id} news={news} />
            ))}
          </ul>
          {hidden > 0 && (
            <Button onClick={() => setIsOpen(true)} variant="secondary">
              {t.news.more(hidden)}
            </Button>
          )}
        </>
      )}
    </Invitations>
  )
}

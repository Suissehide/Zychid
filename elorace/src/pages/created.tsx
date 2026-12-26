import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Versus } from '@zychid/ui/champion'
import { Note } from '@zychid/ui/data'
import { HEROES, useChampions } from '@zychid/ui/site/champions'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import { ArrowRight, CircleCheck } from 'lucide-react'

import { queries } from '../api'
import { statusOf } from '../challenge'
import { InviteLink } from '../components/invite-link'
import { daysTo } from '../components/time'
import { useLanguage } from '../i18n'

export function CreatedPage({ id }: { id: string }) {
  const { t } = useLanguage()
  const { art } = useChampions()
  const { data, error } = useQuery(queries.challenge(id))
  useTitle(data?.name)
  if (error) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  return (
    <Versus
      className="items-stretch"
      height={560}
      {...art(HEROES.lux)}
      tone="primary"
      width="52%"
    >
      <div className="flex max-w-[560px] flex-col gap-4">
        <Note className="font-bold text-base" icon={CircleCheck} size={20}>
          {t.created.note}
        </Note>
        <h1 className="display m-0 text-[60px] leading-[58px] lg:text-[104px] lg:leading-[94px]">
          {t.created.title}
        </h1>
        <p className="m-0 font-semibold">
          {statusOf(data) === 'upcoming'
            ? t.created.text(data.name, daysTo(data.startsAt, Date.now()))
            : t.created.started(data.name)}
        </p>
        {data.invite && (
          <div className="[&_button]:bg-ink [&_div>div]:bg-ground [&_div>div]:text-ink [&_button]:text-ground">
            <InviteLink invite={data.invite} />
          </div>
        )}
        <Button asChild className="self-start" variant="secondary">
          <Link params={{ challengeId: id }} to="/defis/$challengeId">
            {t.home.see}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </Versus>
  )
}

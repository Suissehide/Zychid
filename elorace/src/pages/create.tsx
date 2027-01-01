import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { EmptyState } from '@zychid/ui/feedback'
import { PageTitle, SectionTitle } from '@zychid/ui/layout'
import {
  api,
  queries as common,
  type RiotAccount,
  refresh,
} from '@zychid/ui/site/api'
import { HEROES, useChampions } from '@zychid/ui/site/champions'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import { Link2, Plus } from 'lucide-react'
import { useState } from 'react'

import { type Challenge, type Plan, queries, type TeamsInput } from '../api'
import { ChallengeForm } from '../components/form'
import { useLanguage } from '../i18n'
import { inputOf } from '../teams'

const DAY = 24 * 60 * 60 * 1000
const WEEKS_4 = 27

const dayAt = (days: number, hours: number, minutes: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hours, minutes, 0, 0)
  return date
}

/** Les mêmes équipes, vides. */
const teamsFrom = (source: Challenge): TeamsInput | null => {
  const teams = inputOf(source)
  return (
    teams && {
      ...teams,
      list: teams.list.map(({ name, emblem }) => ({ name, emblem })),
    }
  )
}

/** Demain soir pour quatre semaines, ou les règles et la durée d'un défi fini. */
function startingFrom(source?: Challenge): Plan {
  const start = dayAt(1, 18, 0)
  if (!source) {
    return {
      game: 'lol',
      name: '',
      startsAt: start.toISOString(),
      endsAt: dayAt(1 + WEEKS_4, 23, 59).toISOString(),
      maxGames: 100,
      rankBy: 'final',
      isPublic: false,
      teams: null,
    }
  }
  const length = Math.max(
    DAY,
    new Date(source.endsAt).getTime() - new Date(source.startsAt).getTime(),
  )
  const { game, name, maxGames, rankBy, isPublic } = source
  return {
    game,
    name,
    maxGames,
    rankBy,
    isPublic,
    teams: teamsFrom(source),
    startsAt: start.toISOString(),
    endsAt: new Date(start.getTime() + length).toISOString(),
  }
}

export function CreatePage({ reprendre }: { reprendre?: string }) {
  const { t } = useLanguage()
  const accounts = useQuery(common.accounts)
  useTitle(t.form.create)
  const source = useQuery({
    ...queries.challenge(reprendre ?? ''),
    enabled: Boolean(reprendre),
    refetchInterval: false,
  })
  if (accounts.error) {
    return <Problem error={accounts.error} />
  }
  if (!accounts.data || source.isLoading) {
    return <Loading />
  }
  if (accounts.data.length === 0) {
    return (
      <Page>
        <PageTitle>{t.form.create}</PageTitle>
        <EmptyState text={t.form.noAccountText} title={t.form.noAccount}>
          <Button asChild>
            <Link search={{ retour: '/creer' }} to="/lier">
              <Link2 aria-hidden />
              {t.account.link}
            </Link>
          </Button>
        </EmptyState>
      </Page>
    )
  }
  return <Create accounts={accounts.data} source={source.data} />
}

function Create({
  accounts,
  source,
}: {
  accounts: RiotAccount[]
  source?: Challenge
}) {
  const { t } = useLanguage()
  const { art } = useChampions()
  const navigate = useNavigate()
  const initial = startingFrom(source)
  const [isTeamed, setIsTeamed] = useState(Boolean(initial.teams))
  const create = useMutation({
    mutationFn: (body: Partial<Plan> & { accountIds: string[] }) =>
      api<{ id: string }>('/challenges', 'POST', body),
    onSuccess: ({ id }) => {
      refresh('challenges')
      refresh('riot')
      navigate({
        to: '/defis/$challengeId/lien',
        params: { challengeId: id },
        replace: true,
      })
    },
  })
  const { image, focus } = art(HEROES.jinx)
  return (
    <Page>
      <PageTitle>{t.form.create}</PageTitle>
      <div className="grid grid-cols-1 gap-11 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_460px] xl:gap-20">
        <ChallengeForm
          accounts={accounts}
          error={create.error}
          initial={initial}
          isPending={create.isPending}
          onMode={setIsTeamed}
          onSubmit={(rules, accountIds) =>
            create.mutate({ ...rules, accountIds })
          }
          submit={
            <>
              <Plus aria-hidden />
              {t.form.submit}
            </>
          }
        />
        <aside className="flex flex-col gap-4">
          <span
            aria-hidden
            className="hidden h-[300px] overflow-hidden bg-line lg:block"
          >
            {image && (
              <img
                alt=""
                className="size-full object-cover"
                src={image}
                style={{ objectPosition: focus }}
              />
            )}
          </span>
          <SectionTitle>{t.form.after}</SectionTitle>
          <p className="m-0">{(isTeamed ? t.teams : t.form).afterText}</p>
          <p className="m-0 text-muted">
            {(isTeamed ? t.teams : t.form).afterRules}
          </p>
        </aside>
      </div>
    </Page>
  )
}

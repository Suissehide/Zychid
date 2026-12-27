import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Banner, toast } from '@zychid/ui/feedback'
import { PageTitle } from '@zychid/ui/layout'
import { api, refresh } from '@zychid/ui/site/api'
import { Page } from '@zychid/ui/site/page'
import { Loading, Missing, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'

import { type Challenge, type Plan, queries } from '../api'
import { statusOf } from '../challenge'
import { ChallengeForm } from '../components/form'
import { useDates } from '../components/time'
import { useLanguage } from '../i18n'
import { inputOf } from '../teams'

export function EditPage({ id }: { id: string }) {
  const { data, error } = useQuery(queries.challenge(id))
  const { t } = useLanguage()
  useTitle(data && t.form.edit)
  if (error) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  return data.isOwner && statusOf(data) !== 'done' ? (
    <Edit challenge={data} />
  ) : (
    <Missing />
  )
}

function Edit({ challenge }: { challenge: Challenge }) {
  const { t } = useLanguage()
  const { day } = useDates()
  const navigate = useNavigate()
  const params = { challengeId: challenge.id }
  const isStarted = statusOf(challenge) === 'active'
  const save = useMutation({
    mutationFn: (rules: Partial<Plan>) =>
      api(`/challenges/${challenge.id}`, 'PATCH', rules),
    onSuccess: async () => {
      await refresh('challenges')
      toast(t.form.saved)
      navigate({ to: '/defis/$challengeId', params })
    },
  })
  return (
    <Page>
      <div className="flex flex-col gap-3">
        <Link
          className="inline-flex min-h-11 items-center self-start font-semibold text-muted text-sm underline hover:text-ink"
          params={params}
          to="/defis/$challengeId/gerer"
        >
          {t.manage.title}
        </Link>
        <PageTitle>{t.form.edit}</PageTitle>
      </div>
      <div className="flex w-full max-w-[788px] flex-col gap-8">
        {isStarted && (
          <Banner title={t.form.started(day(challenge.startsAt))}>
            {t.form.startedText}
          </Banner>
        )}
        <ChallengeForm
          error={save.error}
          initial={{ ...challenge, teams: inputOf(challenge) }}
          isPending={save.isPending}
          isStarted={isStarted}
          onSubmit={(rules) => save.mutate(rules)}
          submit={t.form.save}
        />
      </div>
    </Page>
  )
}

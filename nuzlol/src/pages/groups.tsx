import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Banner, EmptyState } from '@zychid/ui/feedback'
import { ChoiceCards, focusError, TextField } from '@zychid/ui/field'
import { PageTitle, SectionTitle } from '@zychid/ui/layout'
import { api, refresh } from '@zychid/ui/site/api'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import { ArrowRight, Plus, Users } from 'lucide-react'
import { type FormEvent, useState } from 'react'

import { queries } from '../api'
import { useLanguage } from '../i18n'

export function GroupsPage() {
  const { t } = useLanguage()
  const { data, error } = useQuery(queries.groups)
  useTitle(t.groups.title)
  if (error) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  return (
    <Page>
      <PageTitle>{t.groups.title}</PageTitle>
      <div className="grid grid-cols-1 items-start gap-11 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-20">
        {data.length > 0 ? (
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {data.map((group) => (
              <li key={group.id}>
                <Link
                  className="flex items-center justify-between gap-4 border-2 border-surface bg-surface p-4 text-ink no-underline hover:border-line"
                  params={{ groupId: group.id }}
                  to="/groupes/$groupId"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="display text-[34px] leading-[34px]">
                      {group.name}
                    </span>
                    <span className="font-semibold text-muted text-xs">
                      {t.groups.summary(
                        group._count.members,
                        group._count.runs,
                      )}
                    </span>
                  </span>
                  <ArrowRight aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<Users aria-hidden size={36} />}
            text={t.groups.emptyText}
            title={t.groups.empty}
          />
        )}
        <CreateGroup />
      </div>
    </Page>
  )
}

function CreateGroup() {
  const { t, errorText } = useLanguage()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [visibility, setVisibility] = useState<'private' | 'public'>('private')
  const [tried, setTried] = useState(false)
  const create = useMutation({
    mutationFn: () =>
      api<{ id: string }>('/groups', 'POST', {
        name: name.trim(),
        isPrivate: visibility === 'private',
      }),
    onSuccess: ({ id }) => {
      refresh('groups')
      navigate({ to: '/groupes/$groupId', params: { groupId: id } })
    },
  })
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTried(true)
    if (name.trim()) {
      create.mutate()
    } else {
      focusError(event.currentTarget)
    }
  }
  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={submit}>
      <SectionTitle>{t.groups.create}</SectionTitle>
      <TextField
        error={tried && !name.trim() && t.groups.nameError}
        label={t.groups.name}
        maxLength={32}
        onChange={(event) => setName(event.target.value)}
        value={name}
      />
      <ChoiceCards
        legend={t.groups.visibility}
        name="visibility"
        onChange={setVisibility}
        options={[
          {
            value: 'public',
            title: t.status.public,
            text: t.groups.publicText,
          },
          {
            value: 'private',
            title: t.status.private,
            text: t.groups.privateText,
          },
        ]}
        value={visibility}
      />
      {create.error && <Banner title={errorText(create.error)} tone="error" />}
      <Button block pending={create.isPending && t.sending} type="submit">
        <Plus aria-hidden />
        {t.groups.create}
      </Button>
    </form>
  )
}

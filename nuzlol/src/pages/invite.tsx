import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Versus } from '@zychid/ui/champion'
import { Avatar } from '@zychid/ui/data'
import { Banner, toast } from '@zychid/ui/feedback'
import { SelectField } from '@zychid/ui/field'
import { api, queries as common, refresh, useMe } from '@zychid/ui/site/api'
import { HEROES, useChampions } from '@zychid/ui/site/champions'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import { ArrowRight, Link2 } from 'lucide-react'
import { useState } from 'react'

import { queries } from '../api'
import { useLanguage } from '../i18n'

const NAMED = 3

export function InvitePage({ code }: { code: string }) {
  const { t } = useLanguage()
  const { art } = useChampions()
  const me = useMe()
  const { data, error } = useQuery(queries.invite(code))
  useTitle(data?.name)
  if (error) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  const names = data.members.map(({ displayName }) => displayName)
  const isMember = data.members.some(({ id }) => id === me?.id)
  const here = `/i/${code}`
  const action = () => {
    if (isMember && data.groupId) {
      return (
        <>
          <Banner title={t.invite.already} tone="ok" />
          <Button asChild>
            <Link params={{ groupId: data.groupId }} to="/groupes/$groupId">
              {t.invite.see}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </>
      )
    }
    if (data.isExpired) {
      return (
        <>
          <Banner title={t.invite.expired} tone="error">
            {t.invite.ask(data.owner.displayName)}
          </Banner>
          <Button asChild variant="secondary">
            <Link to="/">{t.invite.home}</Link>
          </Button>
        </>
      )
    }
    return me ? (
      <Join code={code} isShared={data.isShared} />
    ) : (
      <>
        <Button asChild>
          <Link search={{ invitation: code, retour: here }} to="/inscription">
            {t.invite.signIn}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
        <span className="text-muted text-sm">{t.invite.back}</span>
      </>
    )
  }
  return (
    <Versus
      className="items-stretch"
      height={660}
      {...art(HEROES.jinx)}
      imageHeight={200}
      tone="ground"
      width="53.5%"
    >
      <div className="flex max-w-[520px] flex-col gap-4">
        <div>
          <span className="mb-2 block font-semibold text-lead">
            {t.invite.invites(data.owner.displayName)}
          </span>
          <h1 className="display m-0 break-words text-[60px] leading-[58px] lg:text-[92px] lg:leading-[88px]">
            {data.name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {data.members.slice(0, 6).map((player) => (
            <Avatar
              key={player.id}
              name={player.displayName}
              size={40}
              url={player.avatarUrl}
            />
          ))}
          <span className="pl-1.5 font-semibold text-sm">
            {t.invite.members(names.slice(0, NAMED), names.length - NAMED)}
          </span>
        </div>
        <p className="m-0 font-semibold">{t.invite.text}</p>
        {action()}
      </div>
    </Versus>
  )
}

function Join({ code, isShared }: { code: string; isShared: boolean }) {
  const { t, errorText } = useLanguage()
  const navigate = useNavigate()
  const runs = useQuery(queries.runs)
  const accounts = useQuery(common.accounts)
  // Même départ pour tous : un run déjà commencé ne peut pas entrer.
  const free = isShared
    ? []
    : (runs.data?.filter((run) => !(run.endedAt || run.group)) ?? [])
  const [picked, setPicked] = useState<string>()
  const runId = picked ?? free[0]?.id
  const join = useMutation({
    mutationFn: () =>
      api<{ id: string }>(
        `/invites/${code}/join`,
        'POST',
        runId ? { runId } : {},
      ),
    onSuccess: ({ id }) => {
      refresh('groups')
      refresh('runs')
      refresh('invites')
      toast(t.invite.joined)
      navigate({ to: '/groupes/$groupId', params: { groupId: id } })
    },
  })
  if (accounts.data?.length === 0) {
    return (
      <>
        <Banner title={t.invite.need}>{t.invite.needText}</Banner>
        <Button asChild>
          <Link search={{ retour: `/i/${code}` }} to="/lier">
            <Link2 aria-hidden />
            {t.invite.link}
          </Link>
        </Button>
      </>
    )
  }
  return (
    <>
      {free.length > 0 && (
        <SelectField
          label={t.invite.which}
          onChange={(event) => setPicked(event.target.value)}
          value={runId}
        >
          {free.map((run) => (
            <option key={run.id} value={run.id}>
              {run.name}
            </option>
          ))}
          <option value="">{t.invite.none}</option>
        </SelectField>
      )}
      {isShared && <Banner title={t.groups.shared}>{t.invite.shared}</Banner>}
      {join.error && <Banner title={errorText(join.error)} tone="error" />}
      <Button
        block
        onClick={() => join.mutate()}
        pending={(join.isPending || runs.isPending) && t.sending}
      >
        {t.invite.join}
        <ArrowRight aria-hidden />
      </Button>
    </>
  )
}

import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Versus } from '@zychid/ui/champion'
import { Avatar, KeyFigure } from '@zychid/ui/data'
import { Banner, toast } from '@zychid/ui/feedback'
import {
  api,
  queries as common,
  type RiotAccount,
  refresh,
  useMe,
} from '@zychid/ui/site/api'
import { HEROES, useChampions } from '@zychid/ui/site/champions'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import { ArrowRight, Link2, Plus } from 'lucide-react'
import { useState } from 'react'

import { type GameId, type Invite, queries } from '../api'
import { statusOf } from '../challenge'
import { AccountChoice } from '../components/form'
import { GameTag } from '../components/game-tag'
import { useDates } from '../components/time'
import { useLanguage } from '../i18n'

const NAMED = 3
const SHOWN = 8
const DAY = 24 * 60 * 60 * 1000

export function InvitePage({ code }: { code: string }) {
  const { t } = useLanguage()
  const { art } = useChampions()
  const { range } = useDates()
  const { data, error } = useQuery(queries.invite(code))
  useTitle(data?.name)
  if (error) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  const names = data.players.map(({ displayName }) => displayName)
  const days = Math.round(
    (new Date(data.endsAt).getTime() - new Date(data.startsAt).getTime()) / DAY,
  )
  return (
    <Versus
      className="items-stretch"
      height={660}
      {...art(HEROES.garen)}
      imageHeight={200}
      tone="ground"
      width="53.5%"
    >
      <div className="flex max-w-[520px] flex-col gap-4">
        <div>
          <span className="mb-2 flex flex-wrap items-center gap-x-3.5 gap-y-2 font-semibold text-lead">
            <GameTag game={data.game} size="lg" />
            {t.invite.invites(data.owner.displayName)}
          </span>
          <h1 className="display m-0 break-words text-[60px] leading-[58px] lg:text-[92px] lg:leading-[88px]">
            {data.name}
          </h1>
        </div>
        <span className="font-semibold text-muted text-nav">{range(data)}</span>
        <div className="flex justify-between gap-4">
          <KeyFigure
            label={t.invite.dates}
            size="sm"
            value={t.days(Math.max(1, days))}
          />
          <KeyFigure label={t.invite.max} size="sm" value={data.maxGames} />
          <KeyFigure
            label={t.invite.queue[data.game]}
            size="sm"
            value={data.game === 'tft' ? 'Solo' : 'SoloQ'}
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {data.players.slice(0, SHOWN).map((player) => (
            <Avatar
              key={player.id}
              name={player.displayName}
              size={40}
              url={player.avatarUrl}
            />
          ))}
          <span className="font-semibold text-sm">
            {t.invite.members(names.slice(0, NAMED), names.length - NAMED)}
          </span>
        </div>
        <p className="m-0 font-semibold">
          {data.rankBy === 'final' ? t.invite.final : t.invite.progress}{' '}
          {t.form.tie[data.game]}
        </p>
        <Answer code={code} invite={data} />
      </div>
    </Versus>
  )
}

function Answer({ code, invite }: { code: string; invite: Invite }) {
  const { t } = useLanguage()
  const me = useMe()
  const accounts = useQuery({ ...common.accounts, enabled: Boolean(me) })
  const here = `/i/${code}`
  const status = statusOf(invite)
  if (invite.challengeId && invite.players.some(({ id }) => id === me?.id)) {
    return (
      <>
        <Banner title={t.invite.already} tone="ok" />
        <Button asChild>
          <Link
            params={{ challengeId: invite.challengeId }}
            to="/defis/$challengeId"
          >
            {t.invite.see}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </>
    )
  }
  if (status === 'done') {
    return (
      <>
        <Banner title={t.invite.over}>{t.invite.overText}</Banner>
        <Button asChild>
          <Link to="/creer">
            <Plus aria-hidden />
            {t.nav.create}
          </Link>
        </Button>
      </>
    )
  }
  if (invite.isExpired) {
    return (
      <>
        <Banner title={t.invite.expired} tone="error">
          {t.invite.ask(invite.owner.displayName)}
        </Banner>
        <Button asChild variant="secondary">
          <Link to="/">{t.backHome}</Link>
        </Button>
      </>
    )
  }
  if (!me) {
    return (
      <>
        <Button asChild>
          <Link search={{ invitation: code, retour: here }} to="/connexion">
            {t.invite.signIn}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
        <span className="text-muted text-sm">{t.invite.back}</span>
      </>
    )
  }
  if (accounts.data?.length === 0) {
    return (
      <>
        <Banner title={t.invite.need}>{t.invite.needText}</Banner>
        <Button asChild>
          <Link search={{ retour: here }} to="/lier">
            <Link2 aria-hidden />
            {t.account.link}
          </Link>
        </Button>
      </>
    )
  }
  return (
    accounts.data && (
      <Join
        accounts={accounts.data}
        code={code}
        game={invite.game}
        isLate={status === 'active'}
      />
    )
  )
}

function Join({
  code,
  game,
  accounts,
  isLate,
}: {
  code: string
  game: GameId
  accounts: RiotAccount[]
  isLate: boolean
}) {
  const { t, errorText } = useLanguage()
  const navigate = useNavigate()
  const [accountIds, setAccountIds] = useState(
    accounts.slice(0, 1).map(({ id }) => id),
  )
  const join = useMutation({
    mutationFn: () =>
      api<{ id: string }>(`/challenge-invites/${code}/join`, 'POST', {
        accountIds,
      }),
    onSuccess: ({ id }) => {
      refresh('challenges')
      refresh('challenge-invites')
      refresh('riot')
      toast(t.invite.joined)
      navigate({ to: '/defis/$challengeId', params: { challengeId: id } })
    },
  })
  return (
    <>
      {isLate && <p className="m-0 text-muted text-nav">{t.invite.late}</p>}
      <AccountChoice
        accounts={accounts}
        error={accountIds.length === 0 && t.form.accountsError}
        game={game}
        onChange={setAccountIds}
        value={accountIds}
      />
      {join.error && <Banner title={errorText(join.error)} tone="error" />}
      <Button
        block
        disabled={accountIds.length === 0}
        onClick={() => join.mutate()}
        pending={join.isPending && t.sending}
      >
        {t.invite.join}
        <ArrowRight aria-hidden />
      </Button>
    </>
  )
}

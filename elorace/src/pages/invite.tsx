import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Versus } from '@zychid/ui/champion'
import { Avatar, KeyFigure } from '@zychid/ui/data'
import { Banner, toast } from '@zychid/ui/feedback'
import {
  ApiError,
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

import { type Invite, queries } from '../api'
import { statusOf } from '../challenge'
import { AccountChoice } from '../components/form'
import { GameTag } from '../components/game-tag'
import {
  AllFull,
  placesIn,
  TakenBanner,
  TeamChoice,
  TeamList,
  Uneven,
} from '../components/team-invite'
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
  return (
    <Versus
      className="items-stretch"
      height={660}
      {...art(HEROES.garen)}
      imageHeight={200}
      tone="ground"
      width="53.5%"
    >
      <div className="flex max-w-[600px] flex-col gap-4">
        <div>
          <span className="mb-2 flex flex-wrap items-center gap-x-3.5 gap-y-2 font-semibold text-lead">
            <GameTag game={data.game} size="lg" />
            {(data.teamSize === null ? t.invite : t.teams).invites(
              data.owner.displayName,
            )}
          </span>
          <h1 className="display m-0 break-words text-[60px] leading-[58px] lg:text-[92px] lg:leading-[88px]">
            {data.name}
          </h1>
        </div>
        <span className="font-semibold text-muted text-nav">{range(data)}</span>
        <Terms invite={data} />
        <Answer code={code} invite={data} />
      </div>
    </Versus>
  )
}

/** La durée, le maximum, et comment on gagne. */
function Terms({ invite: data }: { invite: Invite }) {
  const { t } = useLanguage()
  const isTeamed = data.teamSize !== null
  const isFinal = data.rankBy === 'final'
  const { final, progress } = isTeamed
    ? { final: t.teams.finalText, progress: t.teams.progressText }
    : t.invite
  const days = Math.round(
    (new Date(data.endsAt).getTime() - new Date(data.startsAt).getTime()) / DAY,
  )
  return (
    <>
      <div className="flex justify-between gap-4">
        <KeyFigure
          label={t.invite.dates}
          size="sm"
          value={t.days(Math.max(1, days))}
        />
        <KeyFigure
          label={isTeamed ? t.teams.maxEach : t.invite.max}
          size="sm"
          value={data.maxGames}
        />
        {isTeamed ? (
          <KeyFigure
            label={isFinal ? t.teams.averages : t.teams.adds}
            size="sm"
            value={isFinal ? t.table.rank : 'LP'}
          />
        ) : (
          <KeyFigure
            label={t.invite.queue[data.game]}
            size="sm"
            value={data.game === 'tft' ? 'Solo' : 'SoloQ'}
          />
        )}
      </div>
      {!isTeamed && <Entered players={data.players} />}
      <p className="m-0 font-semibold">
        {isFinal ? final : progress}{' '}
        {(isTeamed ? t.teams : t.form).tie[data.game]}
      </p>
    </>
  )
}

function Entered({ players }: Pick<Invite, 'players'>) {
  const { t } = useLanguage()
  const names = players.map(({ displayName }) => displayName)
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {players.slice(0, SHOWN).map((player) => (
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
  )
}

function Answer({ code, invite }: { code: string; invite: Invite }) {
  const { t } = useLanguage()
  const me = useMe()
  const accounts = useQuery({ ...common.accounts, enabled: Boolean(me) })
  const here = `/i/${code}`
  const status = statusOf(invite)
  const isTeamed = invite.teamSize !== null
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
  if (isTeamed && invite.teams.every((team) => placesIn(team, invite) === 0)) {
    return <AllFull invite={invite} />
  }
  if (!me) {
    return (
      <>
        {isTeamed && <TeamList invite={invite} />}
        <Button asChild>
          <Link search={{ invitation: code, retour: here }} to="/inscription">
            {isTeamed ? t.teams.signIn : t.invite.signIn}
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
        {isTeamed && <TeamList invite={invite} />}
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
      <Join accounts={accounts.data} code={code} invite={invite} />
    )
  )
}

function Join({
  code,
  invite,
  accounts,
}: {
  code: string
  invite: Invite
  accounts: RiotAccount[]
}) {
  const { t, errorText } = useLanguage()
  const navigate = useNavigate()
  const join = useMutation({
    mutationFn: (choice: { accountIds: string[]; teamId?: string }) =>
      api<{ id: string }>(`/challenge-invites/${code}/join`, 'POST', choice),
    onSuccess: ({ id }) => {
      refresh('challenges')
      refresh('challenge-invites')
      refresh('riot')
      toast(t.invite.joined)
      navigate({ to: '/defis/$challengeId', params: { challengeId: id } })
    },
    onError: () => refresh('challenge-invites'),
  })
  const isTaken =
    join.error instanceof ApiError && join.error.code === 'equipe-pleine'
  const props = {
    invite,
    accounts,
    isPending: join.isPending,
    onJoin: join.mutate,
  }
  return (
    <>
      {isTaken && join.variables?.teamId && (
        <TakenBanner invite={invite} teamId={join.variables.teamId} />
      )}
      {invite.teamSize === null ? (
        <JoinSolo {...props} />
      ) : (
        <JoinTeam {...props} />
      )}
      {join.error && !isTaken && (
        <Banner title={errorText(join.error)} tone="error" />
      )}
    </>
  )
}

interface JoinProps {
  invite: Invite
  accounts: RiotAccount[]
  isPending: boolean
  onJoin: (choice: { accountIds: string[]; teamId?: string }) => void
}

const firstOf = (accounts: RiotAccount[]) =>
  accounts.slice(0, 1).map(({ id }) => id)

function JoinSolo({ invite, accounts, isPending, onJoin }: JoinProps) {
  const { t } = useLanguage()
  const [accountIds, setAccountIds] = useState(firstOf(accounts))
  return (
    <>
      {statusOf(invite) === 'active' && (
        <p className="m-0 text-muted text-nav">{t.invite.late}</p>
      )}
      <AccountChoice
        accounts={accounts}
        error={accountIds.length === 0 && t.form.accountsError}
        game={invite.game}
        onChange={setAccountIds}
        value={accountIds}
      />
      <Button
        block
        disabled={accountIds.length === 0}
        onClick={() => onJoin({ accountIds })}
        pending={isPending && t.sending}
      >
        {t.invite.join}
        <ArrowRight aria-hidden />
      </Button>
    </>
  )
}

function JoinTeam({ invite, accounts, isPending, onJoin }: JoinProps) {
  const { t } = useLanguage()
  const { day } = useDates()
  const isLate = statusOf(invite) === 'active'
  const [accountIds, setAccountIds] = useState(firstOf(accounts))
  const [picked, setPicked] = useState<string>()
  const open = invite.teams.filter((one) => placesIn(one, invite) > 0)
  const [only] = open.length === 1 ? open : []
  // L'équipe choisie a pu se remplir pendant la lecture.
  const team = open.find(({ id }) => id === picked) ?? only
  return (
    <>
      {isLate && (
        <Banner title={t.teams.started(day(invite.startsAt))}>
          {t.teams.startedText}
        </Banner>
      )}
      <TeamChoice invite={invite} onChange={setPicked} value={team?.id} />
      <AccountChoice
        accounts={accounts}
        game={invite.game}
        isSingle
        onChange={setAccountIds}
        value={accountIds}
      />
      {team && <Uneven invite={invite} teamId={team.id} />}
      {isLate && <span className="text-muted text-sm">{t.teams.locked}</span>}
      <Button
        block
        disabled={!team}
        onClick={() => onJoin({ accountIds, teamId: team?.id })}
        pending={isPending && t.sending}
      >
        {team ? t.teams.join(team.name) : t.teams.pickOne}
        {team && <ArrowRight aria-hidden />}
      </Button>
    </>
  )
}

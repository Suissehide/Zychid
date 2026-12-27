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
import { type ReactNode, useState } from 'react'

import { type Invite, type PersonalInvite, queries } from '../api'
import { statusOf } from '../challenge'
import { AccountChoice } from '../components/form'
import { GameTag } from '../components/game-tag'
import { Refused, useRefusal } from '../components/invitations'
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

/** Où répondre, et comment y revenir après un détour par la connexion. */
interface Source {
  api: string
  here: string
  /** Seulement par lien : il vaut invitation à s'inscrire sur le site. */
  code?: string
  /** Seulement par pseudo : le défi. */
  id?: string
}

export function InvitePage({ code }: { code: string }) {
  return (
    <Shown
      query={useQuery(queries.invite(code))}
      source={{ api: `/challenge-invites/${code}`, here: `/i/${code}`, code }}
    />
  )
}

export function InvitationPage({ id }: { id: string }) {
  const path = `/invitations/${id}`
  return (
    <Shown
      query={useQuery(queries.invitation(id))}
      source={{ api: path, here: path, id }}
    />
  )
}

type AnyInvite = Invite & Partial<PersonalInvite>

function Shown({
  query: { data, error },
  source,
}: {
  query: { data?: AnyInvite; error: Error | null }
  source: Source
}) {
  const { t } = useLanguage()
  const { art } = useChampions()
  const { range } = useDates()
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
              (data.personal?.sender ?? data.owner).displayName,
            )}
          </span>
          <h1 className="display m-0 break-words text-[60px] leading-[58px] lg:text-[92px] lg:leading-[88px]">
            {data.name}
          </h1>
        </div>
        <span className="font-semibold text-muted text-nav">{range(data)}</span>
        {data.personal?.status !== 'cancelled' && <Terms invite={data} />}
        <Answer invite={data} source={source} />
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

function Answer({ source, invite }: { source: Source; invite: AnyInvite }) {
  const { t } = useLanguage()
  const me = useMe()
  const { here, code, id = '' } = source
  const { personal } = invite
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
  if (personal && personal.status !== 'pending') {
    return <Closed id={id} invite={invite} personal={personal} />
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
    return personal ? <NoPlace /> : <AllFull invite={invite} />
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
  return <WithAccount invite={invite} source={source} />
}

/** Connecté : il ne manque plus que le compte Riot à engager. */
function WithAccount({
  source,
  invite,
}: {
  source: Source
  invite: AnyInvite
}) {
  const { t } = useLanguage()
  const accounts = useQuery(common.accounts)
  if (accounts.data?.length === 0) {
    return (
      <>
        {invite.teamSize !== null && <TeamList invite={invite} />}
        <Banner title={t.invite.need}>{t.invite.needText}</Banner>
        <Button asChild>
          <Link search={{ retour: source.here }} to="/lier">
            <Link2 aria-hidden />
            {t.account.link}
          </Link>
        </Button>
        {invite.personal && <Refuse source={source} />}
      </>
    )
  }
  return (
    accounts.data && (
      <Join accounts={accounts.data} invite={invite} source={source} />
    )
  )
}

const BackToMine = () => {
  const { t } = useLanguage()
  return (
    <Button asChild variant="secondary">
      <Link to="/defis">{t.invitations.back}</Link>
    </Button>
  )
}

/** Refusée ou annulée : plus rien à choisir. */
function Closed({
  id,
  invite,
  personal: { sender, status },
}: {
  id: string
  invite: Invite
  personal: PersonalInvite['personal']
}) {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const name = sender.displayName
  return status === 'declined' ? (
    <Refused
      challenge={{ id, name: invite.name }}
      onBlocked={() => navigate({ to: '/defis' })}
      sender={name}
    />
  ) : (
    <>
      <Banner title={t.invitations.cancelled}>
        {t.invitations.cancelledText(name)}
      </Banner>
      <BackToMine />
    </>
  )
}

function NoPlace() {
  const { t } = useLanguage()
  return (
    <>
      <Banner title={t.invitations.full} tone="error">
        {t.invitations.fullText}
      </Banner>
      <BackToMine />
    </>
  )
}

function Refuse({ source }: { source: Source }) {
  const { t } = useLanguage()
  const { refuse } = useRefusal(source.id ?? '')
  return (
    <Button
      onClick={() => refuse.mutate()}
      pending={refuse.isPending && t.sending}
      variant="secondary"
    >
      {t.invitations.refuse}
    </Button>
  )
}

function Join({
  source,
  invite,
  accounts,
}: {
  source: Source
  invite: AnyInvite
  accounts: RiotAccount[]
}) {
  const { t, errorText } = useLanguage()
  const navigate = useNavigate()
  const join = useMutation({
    mutationFn: (choice: { accountIds: string[]; teamId?: string }) =>
      api<{ id: string }>(`${source.api}/join`, 'POST', choice),
    onSuccess: ({ id }) => {
      refresh('challenges')
      refresh('challenge-invites')
      refresh('invitations')
      refresh('riot')
      toast(t.invite.joined)
      navigate({ to: '/defis/$challengeId', params: { challengeId: id } })
    },
    onError: () => {
      refresh('challenge-invites')
      refresh('invitations')
    },
  })
  const isTaken =
    join.error instanceof ApiError && join.error.code === 'equipe-pleine'
  const props = {
    invite,
    accounts,
    isPending: join.isPending,
    onJoin: join.mutate,
    refuse: invite.personal && <Refuse source={source} />,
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
  /** Le bouton pour dire non, sur une invitation par pseudo. */
  refuse?: ReactNode
}

const firstOf = (accounts: RiotAccount[]) =>
  accounts.slice(0, 1).map(({ id }) => id)

function JoinSolo({ invite, accounts, isPending, onJoin, refuse }: JoinProps) {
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
      <div className="flex flex-col gap-3 lg:flex-row">
        <Button
          block
          disabled={accountIds.length === 0}
          onClick={() => onJoin({ accountIds })}
          pending={isPending && t.sending}
        >
          {t.invite.join}
          <ArrowRight aria-hidden />
        </Button>
        {refuse}
      </div>
    </>
  )
}

function JoinTeam({ invite, accounts, isPending, onJoin, refuse }: JoinProps) {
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
      <div className="flex flex-col gap-3 lg:flex-row">
        <Button
          block
          disabled={!team}
          onClick={() => onJoin({ accountIds, teamId: team?.id })}
          pending={isPending && t.sending}
        >
          {team ? t.teams.join(team.name) : t.teams.pickOne}
          {team && <ArrowRight aria-hidden />}
        </Button>
        {refuse}
      </div>
    </>
  )
}

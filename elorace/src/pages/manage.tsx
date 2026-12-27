import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { RankCrest } from '@zychid/ui/data'
import { Banner, Confirm, EmptyBox, toast } from '@zychid/ui/feedback'
import { PageTitle, SectionTitle } from '@zychid/ui/layout'
import { api, refresh } from '@zychid/ui/site/api'
import { Page } from '@zychid/ui/site/page'
import { Loading, Missing, Problem } from '@zychid/ui/site/problems'
import { useRankName } from '@zychid/ui/site/riot-account'
import { useTitle } from '@zychid/ui/site/title'
import { Pencil, RefreshCw, Trash2, X } from 'lucide-react'
import { useState } from 'react'

import { type Challenge, queries, type Racer, type Row } from '../api'
import { playersOf, statusOf } from '../challenge'
import { StatusTag } from '../components/cards'
import { DiscordMessages } from '../components/discord-messages'
import { GameTag } from '../components/game-tag'
import { InviteLink } from '../components/invite-link'
import { InvitePlayersButton } from '../components/invite-players'
import { Portrait } from '../components/ranking'
import { TeamBoard } from '../components/team-manage'
import { useDates, useNow } from '../components/time'
import { useLanguage } from '../i18n'

export function ManagePage({ id }: { id: string }) {
  const { data, error } = useQuery(queries.challenge(id))
  const { t } = useLanguage()
  useTitle(data && t.manage.title)
  if (error) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  return data.isOwner ? <Manage challenge={data} /> : <Missing />
}

function Manage({ challenge }: { challenge: Challenge }) {
  const { t, time } = useLanguage()
  const { day } = useDates()
  const status = statusOf(challenge, useNow())
  const isTeamed = challenge.teamSize !== null
  const isDone = status === 'done'
  const params = { challengeId: challenge.id }
  return (
    <Page>
      <div className="flex flex-col gap-3">
        <Link
          className="inline-flex min-h-11 items-center self-start font-semibold text-muted text-sm underline hover:text-ink"
          params={params}
          to="/defis/$challengeId"
        >
          {t.manage.back}
        </Link>
        <PageTitle>{isTeamed ? t.teams.manage : t.manage.title}</PageTitle>
        <div className="flex flex-wrap items-center gap-3 font-semibold text-muted text-nav">
          <GameTag className="text-ink" game={challenge.game} />
          <StatusTag status={status} />
          {isTeamed &&
            status === 'upcoming' &&
            `${t.time.starts(day(challenge.startsAt), time(challenge.startsAt))}, `}
          {challenge.name},{' '}
          {t.players(playersOf<Racer>(challenge.players).length)}
        </div>
      </div>
      {isDone && <Banner title={t.manage.done}>{t.manage.doneText}</Banner>}
      {isTeamed && <Teams challenge={challenge} />}
      <div className="grid grid-cols-1 gap-11 lg:grid-cols-[minmax(0,1fr)_480px] lg:gap-20">
        {!isTeamed && <Players challenge={challenge} isDone={isDone} />}
        <div
          className={
            isTeamed && !isDone
              ? 'grid grid-cols-1 gap-11 lg:col-span-2 lg:grid-cols-2 lg:gap-20'
              : 'flex flex-col gap-11'
          }
        >
          {isDone ? (
            <Button asChild className="self-start">
              <Link search={{ reprendre: challenge.id }} to="/creer">
                <RefreshCw aria-hidden />
                {t.manage.again}
              </Link>
            </Button>
          ) : (
            <>
              <Invitation challenge={challenge} />
              <DiscordMessages challenge={challenge} />
              <section className="flex flex-col items-start gap-3.5">
                <SectionTitle>{t.manage.rules}</SectionTitle>
                <p className="m-0 text-muted text-nav">
                  {status === 'active'
                    ? t.manage.rulesText
                    : t.manage.rulesBefore}
                </p>
                <Button asChild variant="secondary">
                  <Link params={params} to="/defis/$challengeId/modifier">
                    <Pencil aria-hidden />
                    {t.manage.edit}
                  </Link>
                </Button>
              </section>
            </>
          )}
        </div>
      </div>
      <Delete challenge={challenge} />
    </Page>
  )
}

/** Demande avant de retirer un joueur. */
function useRemoval(challenge: Challenge) {
  const { t, errorText } = useLanguage()
  const [chosen, setChosen] = useState<Row>()
  const remove = useMutation({
    mutationFn: (userId: string) =>
      api(`/challenges/${challenge.id}/participants/${userId}`, 'DELETE'),
    onSuccess: () => refresh('challenges'),
    onError: (error) => toast(errorText(error), 'error'),
  })
  const dialog = (
    <Confirm
      cancel={t.cancel}
      confirm={t.manage.remove}
      danger
      onClose={() => setChosen(undefined)}
      onConfirm={() => chosen && remove.mutate(chosen.userId)}
      open={Boolean(chosen)}
      text={t.manage.removeText}
      title={t.manage.removeAsk(chosen?.displayName ?? '')}
    />
  )
  return { ask: setChosen, dialog }
}

function Teams({ challenge }: { challenge: Challenge }) {
  const { ask, dialog } = useRemoval(challenge)
  return (
    <>
      <TeamBoard challenge={challenge} onRemove={ask} />
      {dialog}
    </>
  )
}

function Players({
  challenge,
  isDone,
}: {
  challenge: Challenge
  isDone: boolean
}) {
  const { t } = useLanguage()
  const rankName = useRankName()
  const { ask, dialog } = useRemoval(challenge)
  const { owner } = challenge
  const players = playersOf<Racer>(challenge.players)
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{t.manage.players}</SectionTitle>
      <ul className="m-0 list-none p-0">
        {players.map((player) => (
          <li
            className="flex min-h-16 items-center gap-3 border-line border-t-2 py-2"
            key={player.id}
          >
            <Portrait row={player} size={44} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-bold">{player.displayName}</span>
              <span className="truncate font-semibold text-muted text-xs">
                {challenge.players
                  .filter(({ userId }) => userId === player.userId)
                  .flatMap(({ account }) =>
                    account ? `${account.gameName}#${account.tagLine}` : [],
                  )
                  .join(', ')}
              </span>
            </span>
            <span className="num flex items-center gap-3 text-[20px] max-sm:hidden sm:w-[150px]">
              <RankCrest tier={player.rank?.tier ?? null} />
              {player.rank ? rankName(player.rank) : t.account.unranked}
            </span>
            <span className="flex w-[116px] justify-end">
              {player.userId === owner.id ? (
                <span className="font-semibold text-muted text-sm">
                  {t.manage.organiser}
                </span>
              ) : (
                !isDone && (
                  <Button
                    aria-label={t.manage.removeWho(player.displayName)}
                    onClick={() => ask(player)}
                    size="sm"
                    variant="ghost"
                  >
                    <X aria-hidden />
                    {t.manage.remove}
                  </Button>
                )
              )}
            </span>
          </li>
        ))}
      </ul>
      {players.length < 2 && !isDone && (
        <EmptyBox text={t.manage.emptyText} title={t.manage.empty} />
      )}
      {dialog}
    </section>
  )
}

function Invitation({ challenge }: { challenge: Challenge }) {
  const { id, invite } = challenge
  const { t, errorText } = useLanguage()
  const renew = useMutation({
    mutationFn: () => api(`/challenges/${id}/invite`, 'POST'),
    onSuccess: async () => {
      await refresh('challenges')
      toast(t.manage.renewed)
    },
    onError: (error) => toast(errorText(error), 'error'),
  })
  return (
    <section className="flex flex-col gap-3.5">
      <SectionTitle>{t.manage.invite}</SectionTitle>
      <InvitePlayersButton challenge={challenge} className="self-start">
        {t.invitations.invite}
      </InvitePlayersButton>
      {invite && <InviteLink invite={invite} />}
      <div className="flex flex-col items-start gap-1">
        <Button
          className="-ml-4"
          onClick={() => renew.mutate()}
          pending={renew.isPending && t.sending}
          size="sm"
          variant="ghost"
        >
          <RefreshCw aria-hidden />
          {t.manage.renew}
        </Button>
        <span className="font-semibold text-muted text-xs">
          {t.manage.renewText}
        </span>
      </div>
    </section>
  )
}

function Delete({ challenge }: { challenge: Challenge }) {
  const { t, errorText } = useLanguage()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const count = playersOf<Racer>(challenge.players).length
  const remove = useMutation({
    mutationFn: () => api(`/challenges/${challenge.id}`, 'DELETE'),
    onSuccess: async () => {
      await navigate({ to: '/defis' })
      refresh('challenges')
      refresh('riot')
      toast(t.manage.deleted)
    },
    onError: (error) => toast(errorText(error), 'error'),
  })
  return (
    <section className="flex flex-col items-start gap-3 border-line border-t-2 pt-7">
      <h2 className="display m-0 text-[28px] leading-7">{t.manage.delete}</h2>
      <p className="m-0 text-muted text-nav">{t.manage.deleteText(count)}</p>
      <Button
        onClick={() => setIsOpen(true)}
        pending={remove.isPending && t.sending}
        variant="outline"
      >
        <Trash2 aria-hidden />
        {t.manage.delete}
      </Button>
      <Confirm
        cancel={t.cancel}
        confirm={t.manage.deleteAction}
        danger
        onClose={() => setIsOpen(false)}
        onConfirm={() => remove.mutate()}
        open={isOpen}
        text={t.manage.deleteWarning(challenge.name, count)}
        title={t.manage.deleteAsk}
      />
    </section>
  )
}

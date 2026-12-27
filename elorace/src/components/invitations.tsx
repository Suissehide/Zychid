import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Avatar } from '@zychid/ui/data'
import { Banner, toast } from '@zychid/ui/feedback'
import { SectionTitle } from '@zychid/ui/layout'
import { api, refresh } from '@zychid/ui/site/api'
import { ArrowRight, RefreshCw } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import { queries, type ReceivedInvite } from '../api'
import { statusOf } from '../challenge'
import { useLanguage } from '../i18n'
import { GameTag } from './game-tag'
import { useDates, useNow } from './time'

/** Refuser une invitation, ou revenir sur son refus. */
export function useRefusal(id: string, onRefused?: () => void) {
  const { errorText } = useLanguage()
  const options = (method: 'PUT' | 'DELETE') => ({
    mutationFn: () => api(`/invitations/${id}/refusal`, method),
    onSettled: () => refresh('invitations'),
    onError: (error: Error) => toast(errorText(error), 'error'),
  })
  return {
    // Avant la relecture, qui retire la carte et ses rappels avec elle.
    refuse: useMutation({ ...options('PUT'), onSuccess: onRefused }),
    undo: useMutation(options('DELETE')),
  }
}

/** Le refus est parti, mais rien n'est joué. */
export function Refused({
  challenge,
  sender,
  onUndo,
  onBlocked,
}: {
  challenge: { id: string; name: string }
  sender: string
  onUndo?: () => void
  onBlocked: () => void
}) {
  const { t, errorText } = useLanguage()
  const { undo } = useRefusal(challenge.id)
  const block = useMutation({
    mutationFn: () => api(`/invitations/${challenge.id}/block`, 'PUT'),
    onSuccess: () => {
      refresh('invitations')
      refresh('invitation-settings')
      toast(t.invitations.blocked(sender))
      onBlocked()
    },
    onError: (error) => toast(errorText(error), 'error'),
  })
  return (
    <div className="flex flex-col gap-3.5">
      <Banner title={`${t.invitations.refused} : ${challenge.name}`}>
        {t.invitations.refusedText(sender)}
      </Banner>
      <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap">
        <Button
          onClick={() => undo.mutate(undefined, { onSuccess: onUndo })}
          pending={undo.isPending && t.sending}
          variant="secondary"
        >
          <RefreshCw aria-hidden />
          {t.invitations.undo}
        </Button>
        <Button
          className="min-h-[50px] whitespace-normal"
          onClick={() => block.mutate()}
          pending={block.isPending && t.sending}
          size="sm"
          variant="ghost"
        >
          {t.invitations.block(sender)}
        </Button>
      </div>
    </div>
  )
}

function InvitationCard({
  invitation,
  onRefused,
}: {
  invitation: ReceivedInvite
  onRefused: () => void
}) {
  const { t, ago } = useLanguage()
  const { day, range } = useDates()
  const { refuse } = useRefusal(invitation.challengeId, onRefused)
  const { sender, name, sentAt, startsAt, players } = invitation
  return (
    <>
      <div className="flex flex-col gap-3 border-2 border-ink bg-surface p-4 lg:flex-row lg:items-center lg:gap-6 lg:px-5 lg:py-[18px]">
        <div className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2 lg:gap-y-0">
          <span className="lg:row-span-2">
            <Avatar
              name={sender.displayName}
              size={52}
              url={sender.avatarUrl}
            />
          </span>
          <span className="flex flex-col gap-x-3 lg:flex-row lg:items-baseline">
            <span className="truncate font-bold">
              {t.invitations.from(sender.displayName)}
            </span>
            <span className="inline-block font-semibold text-muted text-xs first-letter:uppercase">
              {ago(sentAt)}
            </span>
          </span>
          <div className="flex min-w-0 flex-col gap-x-4 gap-y-2 max-lg:col-span-2 lg:flex-row lg:flex-wrap lg:items-center">
            <h3 className="display wrap-anywhere m-0 text-[36px] leading-[38px] lg:text-[40px] lg:leading-[42px]">
              {name}
            </h3>
            <span className="flex items-center gap-4 font-semibold text-muted text-sm">
              <GameTag className="text-ink" game={invitation.game} />
              {range(invitation)}, {t.players(players)}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 gap-3 max-lg:flex-row-reverse max-lg:*:flex-1">
          <Button
            aria-label={t.invitations.refuseWho(name)}
            onClick={() => refuse.mutate()}
            pending={refuse.isPending && t.sending}
            size="sm"
            variant="secondary"
          >
            {t.invitations.refuse}
          </Button>
          <Button asChild size="sm">
            <Link
              params={{ challengeId: invitation.challengeId }}
              to="/invitations/$challengeId"
            >
              <span className="lg:hidden">{t.invitations.seeShort}</span>
              <span className="max-lg:hidden">{t.invitations.see}</span>
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </div>
      {statusOf(invitation, useNow()) === 'active' && (
        <div className="mt-3">
          <Banner title={t.invitations.started(day(startsAt))}>
            {t.invitations.startedText}
          </Banner>
        </div>
      )}
    </>
  )
}

/** Les invitations reçues, en haut de l'accueil et de « Mes défis ». */
export function Invitations({
  title,
  children,
}: {
  title?: string
  /** Ce qui suit les invitations, même sans aucune. */
  children?: ReactNode
}) {
  const { t } = useLanguage()
  const { data = [] } = useQuery(queries.received)
  // Refusées à l'instant : elles restent en place, le temps de changer d'avis.
  const [refused, setRefused] = useState<ReceivedInvite[]>([])
  const isRefused = (id: string) =>
    refused.some(({ challengeId }) => challengeId === id)
  const forget = (id: string) =>
    setRefused((old) => old.filter(({ challengeId }) => challengeId !== id))
  const shown = [
    ...data.filter(({ challengeId }) => !isRefused(challengeId)),
    ...refused,
  ].sort((a, b) => b.sentAt.localeCompare(a.sentAt))
  if (shown.length === 0 && !children) {
    return null
  }
  return (
    <section className="flex flex-col gap-3.5">
      <SectionTitle>{title ?? t.invitations.title(shown.length)}</SectionTitle>
      <ul className="m-0 flex list-none flex-col gap-3 p-0 empty:hidden">
        {shown.map((invitation) => {
          const { challengeId: id, name, sender } = invitation
          return (
            <li key={id}>
              {isRefused(id) ? (
                <Refused
                  challenge={{ id, name }}
                  onBlocked={() => forget(id)}
                  onUndo={() => forget(id)}
                  sender={sender.displayName}
                />
              ) : (
                <InvitationCard
                  invitation={invitation}
                  onRefused={() => setRefused((old) => [...old, invitation])}
                />
              )}
            </li>
          )
        })}
      </ul>
      {children}
    </section>
  )
}

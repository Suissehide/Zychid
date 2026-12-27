import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { Button } from '@zychid/ui/button'
import { cn } from '@zychid/ui/cn'
import { Avatar, Verified } from '@zychid/ui/data'
import { Banner, Dialog, toast } from '@zychid/ui/feedback'
import { TextField } from '@zychid/ui/field'
import { SectionTitle } from '@zychid/ui/layout'
import { api, type Player, refresh } from '@zychid/ui/site/api'
import { Plus, Search, UserPlus } from 'lucide-react'
import { type ComponentProps, type ReactNode, useEffect, useState } from 'react'

import { type Challenge, type Found, queries } from '../api'
import { statusOf } from '../challenge'
import { useLanguage } from '../i18n'
import { InviteLink } from './invite-link'
import { daysTo, useDates, useNow } from './time'

const MIN_SEARCH = 3
const PAUSE = 250

/** La valeur, une fois que le joueur a fini de taper. */
function useSettled(value: string) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), PAUSE)
    return () => clearTimeout(timer)
  }, [value])
  return settled
}

export function PlayerRow({
  player,
  text,
  children,
}: {
  player: Player
  text: ReactNode
  children?: ReactNode
}) {
  return (
    <li className="flex min-h-[70px] items-center gap-3 border-line border-t-2 py-2">
      <Avatar name={player.displayName} url={player.avatarUrl} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-bold">{player.displayName}</span>
        <span className="font-semibold text-muted text-xs">{text}</span>
      </span>
      {children}
    </li>
  )
}

function useSending(challengeId: string) {
  const { errorText } = useLanguage()
  return useMutation({
    mutationFn: ({
      player,
      method,
    }: {
      player: Player
      method: 'PUT' | 'DELETE'
    }) => api(`/challenges/${challengeId}/invitations/${player.id}`, method),
    onSettled: () => refresh('challenges', challengeId),
    onError: (error) => toast(errorText(error), 'error'),
  })
}
type Sending = ReturnType<typeof useSending>

const isSending = ({ isPending, variables }: Sending, { id }: Player) =>
  isPending && variables?.player.id === id

function Cancel({ player, sending }: { player: Player; sending: Sending }) {
  const { t } = useLanguage()
  return (
    <Button
      aria-label={t.invitations.cancelTo(player.displayName)}
      onClick={() => sending.mutate({ player, method: 'DELETE' })}
      pending={isSending(sending, player) && t.sending}
      size="sm"
      variant="ghost"
    >
      {t.cancel}
    </Button>
  )
}

function InviteAgain({
  player,
  sending,
}: {
  player: Player
  sending: Sending
}) {
  const { t } = useLanguage()
  return (
    <Button
      aria-label={t.invitations.againTo(player.displayName)}
      onClick={() => sending.mutate({ player, method: 'PUT' })}
      pending={isSending(sending, player) && t.sending}
      size="sm"
      variant="ghost"
    >
      {t.invitations.again}
    </Button>
  )
}

function FoundRow({
  player,
  canCancel,
  sending,
}: {
  player: Found
  /** Un joueur n'annule que ses propres invitations. */
  canCancel: boolean
  sending: Sending
}) {
  const { t } = useLanguage()
  const { state, shared, riotId, displayName } = player
  const texts = {
    free: t.invitations.shared(shared),
    in: t.invitations.in,
    invited: t.invitations.pending,
    declined: t.invitations.declined,
    closed: t.invitations.closed,
  }
  return (
    <PlayerRow
      player={player}
      text={[riotId, texts[state]].filter(Boolean).join(', ')}
    >
      {state === 'free' && (
        <Button
          aria-label={t.invitations.sendTo(displayName)}
          onClick={() => sending.mutate({ player, method: 'PUT' })}
          pending={isSending(sending, player) && t.sending}
          size="sm"
        >
          <Plus aria-hidden />
          {t.invitations.send}
        </Button>
      )}
      {state === 'in' && <Verified>{t.invitations.inside}</Verified>}
      {state === 'invited' && canCancel && (
        <Cancel player={player} sending={sending} />
      )}
      {state === 'declined' && (
        <InviteAgain player={player} sending={sending} />
      )}
    </PlayerRow>
  )
}

function Sent({
  challengeId,
  sending,
}: {
  challengeId: string
  sending: Sending
}) {
  const { t, ago } = useLanguage()
  const { data } = useQuery(queries.sent(challengeId))
  if (!data?.length) {
    return null
  }
  return (
    <section className="mt-4 flex flex-col gap-3">
      <SectionTitle>{t.invitations.sent}</SectionTitle>
      <ul className="m-0 list-none p-0">
        {data.map((player) => {
          const { id, status, sentAt } = player
          const texts = {
            pending: t.invitations.sentAgo(ago(sentAt).toLowerCase()),
            declined: t.invitations.declined,
            joined: t.invitations.joined,
          }
          return (
            <PlayerRow key={id} player={player} text={texts[status]}>
              {status === 'pending' && (
                <Cancel player={player} sending={sending} />
              )}
              {status === 'declined' && (
                <InviteAgain player={player} sending={sending} />
              )}
              {status === 'joined' && (
                <Verified>{t.invitations.inside}</Verified>
              )}
            </PlayerRow>
          )
        })}
      </ul>
    </section>
  )
}

function Content({ challenge }: { challenge: Challenge }) {
  const { t } = useLanguage()
  const [typed, setTyped] = useState('')
  const pseudo = useSettled(typed.trim())
  const {
    data = [],
    isPlaceholderData,
    isSuccess,
  } = useQuery({
    ...queries.found(challenge.id, pseudo),
    placeholderData: keepPreviousData,
  })
  const { data: mine = [] } = useQuery(queries.sent(challenge.id))
  const sending = useSending(challenge.id)
  // Invités depuis l'ouverture : leur ligne reste en place, pour annuler aussitôt.
  const [invited, setInvited] = useState<string[]>([])
  const { variables } = sending
  const last =
    sending.isSuccess && variables?.method === 'PUT' ? variables.player : null
  const invite: Sending['mutate'] = (choice, options) => {
    if (choice.method === 'PUT') {
      setInvited((old) => [...old, choice.player.id])
    }
    sending.mutate(choice, options)
  }
  const row = { ...sending, mutate: invite } as Sending
  const found = data.filter(
    ({ id, state }) => pseudo || state === 'free' || invited.includes(id),
  )
  const isRead = isSuccess && !isPlaceholderData
  const isMissing = isRead && pseudo.length >= MIN_SEARCH && found.length === 0
  const isClosed =
    found.length > 0 && found.every(({ state }) => state === 'closed')
  return (
    <>
      <div className="mt-3">
        <TextField
          autoCapitalize="none"
          autoComplete="off"
          className="bg-ground"
          enterKeyHint="search"
          error={isMissing && t.invitations.missing}
          hint={t.invitations.hint}
          icon={<Search aria-hidden size={20} />}
          label={t.invitations.search}
          maxLength={16}
          onChange={(event) => {
            setTyped(event.target.value)
            sending.reset()
          }}
          placeholder={t.invitations.placeholder}
          value={typed}
        />
      </div>
      {!pseudo && found.length > 0 && (
        <SectionTitle>{t.invitations.friends}</SectionTitle>
      )}
      {found.length > 0 && (
        <ul className="m-0 list-none p-0">
          {found.map((player) => (
            <FoundRow
              canCancel={mine.some(({ id }) => id === player.id)}
              key={player.id}
              player={player}
              sending={row}
            />
          ))}
        </ul>
      )}
      {last && (
        <Banner title={t.invitations.done(last.displayName)} tone="ok">
          {t.invitations.doneText}
        </Banner>
      )}
      {!(isMissing || isClosed) && (
        <Sent challengeId={challenge.id} sending={row} />
      )}
      {challenge.invite && (
        <LinkInstead
          invite={challenge.invite}
          reason={
            (isMissing && t.invitations.missingText) ||
            (isClosed && t.invitations.closedText)
          }
        />
      )}
    </>
  )
}

/** Le lien, toujours là pour qui ne s'invite pas par son pseudo. */
function LinkInstead({
  invite,
  reason,
}: {
  invite: NonNullable<Challenge['invite']>
  reason: string | false
}) {
  const { t } = useLanguage()
  return (
    <div className={cn('flex flex-col gap-3.5', !reason && 'mt-4 gap-2')}>
      {reason && <p className="m-0 text-muted text-nav">{reason}</p>}
      <InviteLink invite={invite} />
      {!reason && (
        <span className="font-semibold text-muted text-xs">
          {t.invitations.link}
        </span>
      )}
    </div>
  )
}

/** Le panneau où chercher un joueur, l'inviter et suivre les réponses. */
export function InvitePlayers({
  challenge,
  open,
  onClose,
}: {
  challenge: Challenge
  open: boolean
  onClose: () => void
}) {
  const { t } = useLanguage()
  const { left } = useDates()
  const now = useNow()
  const { name, startsAt, endsAt } = challenge
  const when =
    statusOf(challenge, now) === 'upcoming'
      ? t.time.startsIn(daysTo(startsAt, now))
      : t.time.still(left(endsAt, now))
  return (
    <Dialog
      close={t.close}
      isDrawer
      onClose={onClose}
      open={open}
      title={t.invitations.invite}
    >
      <span className="-mt-1.5 font-semibold text-muted text-nav">
        {name}, {when.toLowerCase()}
      </span>
      <Content challenge={challenge} />
    </Dialog>
  )
}

/** Le bouton et son panneau, pour qui a le droit d'inviter. */
export function InvitePlayersButton({
  challenge,
  children,
  ...props
}: { challenge: Challenge } & ComponentProps<typeof Button>) {
  const { t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  if (!challenge.invite) {
    return null
  }
  return (
    <>
      <Button {...props} onClick={() => setIsOpen(true)}>
        <UserPlus aria-hidden />
        {children ?? t.challenge.invite}
      </Button>
      <InvitePlayers
        challenge={challenge}
        onClose={() => setIsOpen(false)}
        open={isOpen}
      />
    </>
  )
}

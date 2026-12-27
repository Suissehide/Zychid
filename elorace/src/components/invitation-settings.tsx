import { useMutation, useQuery } from '@tanstack/react-query'
import { Button } from '@zychid/ui/button'
import { toast } from '@zychid/ui/feedback'
import { ChoiceCards } from '@zychid/ui/field'
import { SectionTitle } from '@zychid/ui/layout'
import { api, refresh } from '@zychid/ui/site/api'

import { type InvitesFrom, queries } from '../api'
import { useLanguage } from '../i18n'
import { PlayerRow } from './invite-players'

/** Dans Mon compte : qui peut m'inviter par mon pseudo. */
export function InvitationSettings() {
  const { t, errorText } = useLanguage()
  const { data } = useQuery(queries.inviteSettings)
  const options = {
    onSettled: () => refresh('invitation-settings'),
    onError: (error: Error) => toast(errorText(error), 'error'),
  }
  const save = useMutation({
    mutationFn: (from: InvitesFrom) =>
      api('/invitation-settings', 'PATCH', { from }),
    ...options,
  })
  const unblock = useMutation({
    mutationFn: (id: string) =>
      api(`/invitation-settings/blocked/${id}`, 'DELETE'),
    ...options,
    onSuccess: () => refresh('invitations'),
  })
  if (!data) {
    return null
  }
  return (
    <section className="flex flex-col gap-3.5">
      <SectionTitle>{t.invitations.settings}</SectionTitle>
      <ChoiceCards
        legend={t.invitations.who}
        name="invitations"
        onChange={save.mutate}
        options={[
          {
            value: 'everyone',
            title: t.invitations.everyone,
            text: t.invitations.everyoneText,
          },
          {
            value: 'friends',
            title: t.invitations.friendsOnly,
            text: t.invitations.friendsText,
          },
          {
            value: 'nobody',
            title: t.invitations.nobody,
            text: t.invitations.nobodyText,
          },
        ]}
        // Le choix bouge au clic, sans attendre le serveur.
        value={save.isPending ? save.variables : data.from}
      />
      {data.blocked.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="m-0 font-bold text-sm">
            {t.invitations.blockedTitle}
          </h3>
          <ul className="m-0 list-none p-0">
            {data.blocked.map((player) => (
              <PlayerRow
                key={player.id}
                player={player}
                text={t.invitations.blockedText}
              >
                <Button
                  aria-label={t.invitations.unblockWho(player.displayName)}
                  onClick={() => unblock.mutate(player.id)}
                  size="sm"
                  variant="ghost"
                >
                  {t.invitations.unblock}
                </Button>
              </PlayerRow>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

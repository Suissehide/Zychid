import { CopyField } from '@zychid/ui/feedback'

import type { Challenge } from '../api'
import { useLanguage } from '../i18n'

export const inviteUrl = (code: string) => `${location.origin}/i/${code}`

/** Le lien à partager, ou un mot s'il a expiré. */
export function InviteLink({
  invite,
}: {
  invite: NonNullable<Challenge['invite']>
}) {
  const { t } = useLanguage()
  return new Date(invite.expiresAt).getTime() > Date.now() ? (
    <CopyField
      label={t.challenge.inviteLink}
      labels={t.copy}
      value={inviteUrl(invite.code)}
    />
  ) : (
    <p className="m-0 font-semibold text-loss text-nav">{t.manage.expired}</p>
  )
}

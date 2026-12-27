import { useMutation, useQuery } from '@tanstack/react-query'
import { toast } from '@zychid/ui/feedback'
import { Switch } from '@zychid/ui/field'
import { SectionTitle } from '@zychid/ui/layout'
import { api, queryClient, refresh } from '@zychid/ui/site/api'

import { queries, type NotificationSettings as Settings } from '../api'
import { useLanguage } from '../i18n'

const { queryKey } = queries.notificationSettings

/** Dans Mon compte : être cité sur Discord, et voir les nouvelles sur l'accueil. */
export function NotificationSettings() {
  const { t, errorText } = useLanguage()
  const { data } = useQuery(queries.notificationSettings)
  const save = useMutation({
    mutationFn: (change: Partial<Settings>) =>
      api('/notification-settings', 'PATCH', change),
    // L'interrupteur bouge au toucher, sans attendre le serveur.
    onMutate: (change) =>
      queryClient.setQueryData(queryKey, (old) => old && { ...old, ...change }),
    onSuccess: () => refresh('news'),
    onError: (error) => {
      toast(errorText(error), 'error')
      refresh('notification-settings')
    },
  })
  if (!data) {
    return null
  }
  const { hasDiscord, discordMentions, showNews } = data
  return (
    <section className="flex flex-col gap-2.5">
      <SectionTitle>{t.news.settings}</SectionTitle>
      <div>
        <Switch
          checked={discordMentions && hasDiscord}
          disabled={!hasDiscord}
          hint={hasDiscord ? t.news.mentionHint : t.news.mentionOff}
          label={t.news.mention}
          onClick={() => save.mutate({ discordMentions: !discordMentions })}
        />
        <Switch
          checked={showNews}
          hint={t.news.showHint}
          label={t.news.show}
          onClick={() => save.mutate({ showNews: !showNews })}
        />
      </div>
    </section>
  )
}

import { useMe } from '@zychid/ui/site/api'
import { SiteShell } from '@zychid/ui/site/shell'

import { useLanguage } from './i18n'

export function Shell() {
  const { t } = useLanguage()
  const me = useMe()
  return (
    <SiteShell
      links={
        me
          ? [
              { to: '/defis', label: t.nav.challenges },
              { to: '/creer', label: t.nav.create },
            ]
          : [
              { to: '/', hash: 'etapes', label: t.nav.how },
              { to: '/', hash: 'questions', label: t.nav.questions },
            ]
      }
      site="elorace"
      start={{ label: t.nav.create, retour: '/creer' }}
    />
  )
}

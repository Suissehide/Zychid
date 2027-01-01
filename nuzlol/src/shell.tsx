import { useMe } from '@zychid/ui/site/api'
import { SiteShell } from '@zychid/ui/site/shell'

import { useLanguage } from './i18n'

export function Shell() {
  const { t } = useLanguage()
  const me = useMe()
  const rules = { to: '/regles', label: t.nav.rules } as const
  return (
    <SiteShell
      links={
        me
          ? [
              { to: '/runs', label: t.nav.runs },
              { to: '/bilan', label: t.nav.summary },
              { to: '/commencer', label: t.nav.start },
              rules,
            ]
          : [rules]
      }
      site="nuzlol"
      start={{ label: t.nav.start, retour: '/commencer' }}
      menuOnly={me ? [{ to: '/groupes', label: t.groups.title }] : []}
    />
  )
}

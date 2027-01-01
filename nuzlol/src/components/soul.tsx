import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionPortrait } from '@zychid/ui/champion'
import { Banner, Confirm, CopyField, toast } from '@zychid/ui/feedback'
import { SectionTitle } from '@zychid/ui/layout'
import { api, refresh } from '@zychid/ui/site/api'
import { useChampions } from '@zychid/ui/site/champions'
import { Link2, Trash2 } from 'lucide-react'
import { useState } from 'react'

import type { Run } from '../api'
import { useLanguage } from '../i18n'

/** Rien ne compte tant que le partenaire n'a pas ouvert le lien. */
export function WaitingSoul({ run }: { run: Run }) {
  const { t, errorText } = useLanguage()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const cancel = useMutation({
    mutationFn: () => api(`/runs/${run.id}`, 'DELETE'),
    onSuccess: async () => {
      await navigate({ to: '/runs' })
      refresh('runs')
      refresh('groups')
      toast(t.soul.cancelled)
    },
    onError: (error) => {
      toast(errorText(error), 'error')
      refresh('runs', run.id)
    },
  })
  return (
    <section className="flex flex-col gap-4">
      <Banner title={t.soul.waiting}>{t.soul.waitingText}</Banner>
      {run.soul?.code && (
        <>
          <CopyField
            label={t.soul.link}
            labels={t.copy}
            value={`${location.origin}/duo/${run.soul.code}`}
          />
          <Button
            className="self-start"
            onClick={() => setIsOpen(true)}
            pending={cancel.isPending && t.sending}
            size="sm"
            variant="outline"
          >
            <Trash2 aria-hidden />
            {t.soul.cancel}
          </Button>
          <Confirm
            cancel={t.soul.keep}
            confirm={t.soul.cancel}
            danger
            onClose={() => setIsOpen(false)}
            onConfirm={() => cancel.mutate()}
            open={isOpen}
            text={t.soul.cancelText}
            title={t.soul.cancelAsk}
          />
        </>
      )}
    </section>
  )
}

/** Qui meurt avec qui. */
export function SoulLinks({ run }: { run: Run }) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const partner = run.soul?.partner
  const alive = [...run.team, ...run.storage]
  const portrait = (id: number) => (
    <ChampionPortrait name={name(id)} size={44} src={tile(id)} />
  )
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{t.modes.soul}</SectionTitle>
      {partner ? (
        <span className="font-semibold text-nav">
          {t.soul.with}{' '}
          <Link
            className="text-ink underline"
            params={{ runId: partner.runId }}
            to="/runs/$runId"
          >
            {partner.player.displayName}
          </Link>
        </span>
      ) : (
        <p className="m-0 text-muted text-nav">{t.soul.hidden}</p>
      )}
      {partner && alive.length > 0 && (
        <ul className="m-0 list-none p-0">
          {alive.map(({ championId }) => {
            const theirs = run.soul?.links.find(
              ({ mine }) => mine === championId,
            )?.theirs
            return (
              <li
                className="flex items-center gap-3 border-line border-t-2 py-2"
                key={championId}
              >
                {portrait(championId)}
                <span className="min-w-0 flex-1 truncate font-bold text-sm">
                  {name(championId)}
                </span>
                <Link2
                  aria-hidden
                  className={theirs ? '' : 'text-muted'}
                  size={18}
                />
                {theirs ? (
                  <>
                    <span className="min-w-0 flex-1 truncate text-right font-bold text-sm">
                      {name(theirs)}
                    </span>
                    {portrait(theirs)}
                  </>
                ) : (
                  <span className="min-w-0 flex-1 text-right text-muted text-sm">
                    {t.soul.single}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {partner && <span className="text-muted text-sm">{t.soul.text}</span>}
    </section>
  )
}

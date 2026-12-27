import { useMutation, useQuery } from '@tanstack/react-query'
import { Button } from '@zychid/ui/button'
import { cn } from '@zychid/ui/cn'
import { Verified } from '@zychid/ui/data'
import { Banner, Confirm, toast } from '@zychid/ui/feedback'
import { SectionTitle } from '@zychid/ui/layout'
import { api, queryClient, refresh } from '@zychid/ui/site/api'
import { Radio } from 'lucide-react'
import { useState } from 'react'

import { queries, type TwitchLinkState } from '../api'
import { useLanguage } from '../i18n'

/** Ce que Twitch vient de répondre. */
export const OUTCOMES = ['annulee', 'prise', 'panne', 'reliee'] as const
export interface TwitchReturn {
  twitch?: (typeof OUTCOMES)[number]
  /** La chaîne déjà reliée par un autre. */
  chaine?: string
}

/** Relier sa chaîne Twitch, choisir de se montrer, la délier. */
export function TwitchChannel(back: TwitchReturn) {
  const { t } = useLanguage()
  const { data } = useQuery(queries.twitch)
  if (!(data?.canLink || data?.channel)) {
    return null
  }
  return (
    <section className="flex flex-col gap-3.5">
      <SectionTitle>Twitch</SectionTitle>
      <p className="m-0 text-muted text-nav">{t.twitch.text}</p>
      {data.channel ? (
        <Linked channel={data.channel} />
      ) : (
        <Unlinked {...back} />
      )}
    </section>
  )
}

function Unlinked({ twitch, chaine }: TwitchReturn) {
  const { t } = useLanguage()
  const label =
    (twitch === 'prise' && t.twitch.linkOther) ||
    (twitch === 'panne' && t.twitch.retry) ||
    t.twitch.link
  return (
    <>
      {twitch === 'annulee' && (
        <Banner title={t.twitch.cancelled}>{t.twitch.cancelledText}</Banner>
      )}
      {twitch === 'prise' && (
        <Banner title={t.twitch.taken(chaine)} tone="error">
          {t.twitch.takenText}
        </Banner>
      )}
      {twitch === 'panne' && (
        <Banner title={t.twitch.down} tone="error">
          {t.twitch.downText}
        </Banner>
      )}
      <Button asChild className="self-start" variant="twitch">
        <a href="/api/twitch/start">
          <Radio aria-hidden />
          {label}
        </a>
      </Button>
      <span className="font-semibold text-muted text-sm">{t.twitch.how}</span>
    </>
  )
}

function Linked({
  channel: { login, isShown },
}: {
  channel: NonNullable<TwitchLinkState['channel']>
}) {
  const { t, errorText } = useLanguage()
  const [isAsking, setIsAsking] = useState(false)
  const onError = (error: Error) => toast(errorText(error), 'error')
  const show = useMutation({
    mutationFn: () => api('/twitch', 'PATCH', { isShown: !isShown }),
    onSuccess: () => {
      queryClient.setQueryData(
        queries.twitch.queryKey,
        (old) => old && { ...old, channel: { login, isShown: !isShown } },
      )
      refresh('challenges')
    },
    onError,
  })
  const unlink = useMutation({
    mutationFn: () => api('/twitch', 'DELETE'),
    onSuccess: () => {
      refresh('twitch')
      refresh('challenges')
      toast(t.twitch.unlinked)
    },
    onError,
  })
  // L'interrupteur bouge au clic, sans attendre le serveur.
  const isOn = show.isPending !== isShown
  return (
    <>
      <div className="flex min-h-[66px] flex-wrap items-center gap-3 bg-surface px-3.5 py-2.5">
        <span className="grid size-[38px] shrink-0 place-items-center bg-twitch text-on-twitch">
          <Radio aria-hidden size={20} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold text-muted text-xs">
            {t.twitch.yours}
          </span>
          <span className="truncate font-bold text-nav">{login}</span>
          <Verified>{t.twitch.linked}</Verified>
        </span>
        <Button
          onClick={() => setIsAsking(true)}
          pending={unlink.isPending && t.sending}
          size="sm"
          variant="secondary"
        >
          {t.twitch.unlink}
        </Button>
      </div>
      <button
        aria-checked={isOn}
        aria-describedby="twitch-qui"
        className="flex min-h-12 items-center justify-between gap-4 border-0 bg-transparent p-0 text-left font-bold text-ink text-nav"
        disabled={show.isPending}
        onClick={() => show.mutate()}
        role="switch"
        type="button"
      >
        {t.twitch.show}
        <span
          aria-hidden
          className={cn(
            'flex h-7 w-[52px] shrink-0 items-center p-1',
            isOn ? 'justify-end bg-primary' : 'bg-line',
          )}
        >
          <span className={cn('size-5', isOn ? 'bg-ground' : 'bg-muted')} />
        </span>
      </button>
      <span className="font-semibold text-muted text-sm" id="twitch-qui">
        {t.twitch.who}
      </span>
      <Confirm
        cancel={t.cancel}
        confirm={t.twitch.unlink}
        onClose={() => setIsAsking(false)}
        onConfirm={() => unlink.mutate()}
        open={isAsking}
        text={t.twitch.unlinkText}
        title={t.twitch.unlinkAsk(login)}
      />
    </>
  )
}

import { useMutation, useQuery } from '@tanstack/react-query'
import { Hash, Link2, Send } from 'lucide-react'
import { type FormEvent, type ReactNode, useState } from 'react'

import { Button } from '../button'
import { Verified } from '../data'
import { Banner, Confirm, Dialog, toast } from '../feedback'
import { focusError, Switch, TextField } from '../field'
import { api, queryClient, read, refresh } from './api'
import { useLanguage } from './language'

export interface DiscordChannel {
  name: string
  linkedBy: string
  linkedAt: string
  /** Discord refuse les messages : salon ou webhook supprimé. */
  isBroken: boolean
  events: string[]
  isQuiet: boolean
  mentions: boolean
}
type Settings = Pick<DiscordChannel, 'events' | 'isQuiet' | 'mentions'>

const discordQuery = (path: string) =>
  read<{ channel: DiscordChannel | null }>(path)
const refreshChannel = (path: string) =>
  refresh(...path.slice(1).split('/').slice(0, 2))

export const useDiscord = (path: string) => useQuery(discordQuery(path)).data

const INVITE = /discord\.gg\/|discord(?:app)?\.com\/invite\//i
/** Même forme que celle que le serveur accepte. */
const WEBHOOK =
  /^https:\/\/(?:(?:ptb|canary)\.)?discord(?:app)?\.com\/api\/(?:v\d+\/)?webhooks\/\d+\/[\w-]+\/?$/

function LinkForm({
  path,
  text,
  onLinked,
}: {
  path: string
  text: string
  onLinked: () => void
}) {
  const { t, errorText } = useLanguage()
  const [link, setLink] = useState('')
  const [name, setName] = useState('')
  const [isChecked, setIsChecked] = useState(false)
  const url = link.trim()
  const save = useMutation({
    mutationFn: () =>
      api(path, 'PUT', {
        link: url,
        name,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }),
    onSuccess: async () => {
      await refreshChannel(path)
      onLinked()
    },
  })
  const isInvite = INVITE.test(url)
  const isWrong = isInvite || (url !== '' && !WEBHOOK.test(url))
  const linkError =
    (isInvite && t.discord.linkInvite) ||
    (isWrong && t.discord.linkWrong) ||
    (isChecked && !url && t.discord.linkMissing) ||
    (save.error && errorText(save.error))
  const nameError =
    isChecked && !name.replace(/^#/, '').trim() && t.discord.nameMissing
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsChecked(true)
    if (!url || isWrong || !name.replace(/^#/, '').trim()) {
      focusError(event.currentTarget)
      return
    }
    save.mutate()
  }
  return (
    <form className="flex flex-col gap-[18px]" noValidate onSubmit={submit}>
      <p className="m-0 text-muted text-nav">{text}</p>
      <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
        {t.discord.steps.map((step, index) => (
          <li className="flex gap-3 text-nav" key={step}>
            <span
              aria-hidden
              className="num size-7 shrink-0 bg-raised text-center text-[22px] leading-7"
            >
              {index + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-2">
        <TextField
          autoCapitalize="none"
          autoComplete="off"
          className="bg-ground"
          error={linkError}
          hint={t.discord.linkHint}
          inputMode="url"
          label={t.discord.link}
          onChange={(event) => {
            setLink(event.target.value)
            save.reset()
          }}
          placeholder="https://discord.com/api/webhooks/"
          spellCheck={false}
          value={link}
        />
        {isWrong && (
          <p className="m-0 text-muted text-nav">{t.discord.linkHelp}</p>
        )}
      </div>
      <TextField
        autoCapitalize="none"
        autoComplete="off"
        className="bg-ground"
        error={nameError}
        hint={t.discord.nameHint}
        label={t.discord.name}
        maxLength={100}
        onChange={(event) => setName(event.target.value)}
        placeholder="#ranked"
        value={name}
      />
      <Button
        disabled={isWrong}
        pending={save.isPending && t.sending}
        type="submit"
      >
        <Link2 aria-hidden />
        {t.discord.submit}
      </Button>
    </form>
  )
}

function Channel({ path, channel }: { path: string; channel: DiscordChannel }) {
  const { t, day, errorText } = useLanguage()
  const [isAsking, setIsAsking] = useState(false)
  const { name, linkedBy, linkedAt } = channel
  const unlink = useMutation({
    mutationFn: () => api(path, 'DELETE'),
    onSuccess: () => {
      refreshChannel(path)
      toast(t.discord.unlinked)
    },
    onError: (error) => toast(errorText(error), 'error'),
  })
  const test = useMutation({
    mutationFn: () => api(`${path}/test`, 'POST'),
    onError: (error) => toast(errorText(error), 'error'),
    onSettled: () => refreshChannel(path),
  })
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 border-2 border-line py-2.5 pr-1 pl-3">
        <span className="grid size-11 shrink-0 place-items-center bg-raised">
          <Hash aria-hidden size={24} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-bold">#{name}</span>
          <Verified>{t.discord.linked(linkedBy, day(linkedAt))}</Verified>
        </span>
        <Button
          onClick={() => setIsAsking(true)}
          pending={unlink.isPending && t.sending}
          size="sm"
          variant="ghost"
        >
          {t.discord.unlink}
        </Button>
      </div>
      {test.isSuccess && (
        <Banner title={t.discord.tested(name)} tone="ok">
          {t.discord.testedText}
        </Banner>
      )}
      <Button
        className="self-start"
        onClick={() => test.mutate()}
        pending={test.isPending && t.sending}
        size="sm"
        variant="secondary"
      >
        <Send aria-hidden />
        {test.isSuccess ? t.discord.testAgain : t.discord.test}
      </Button>
      <Confirm
        cancel={t.cancel}
        confirm={t.discord.unlink}
        onClose={() => setIsAsking(false)}
        onConfirm={() => unlink.mutate()}
        open={isAsking}
        text={t.discord.unlinkText}
        title={t.discord.unlinkAsk(name)}
      />
    </div>
  )
}

export function DiscordBroken({ goesOn }: { goesOn: string }) {
  const { t } = useLanguage()
  return (
    <Banner title={t.discord.broken} tone="error">
      {t.discord.brokenText} {goesOn}
    </Banner>
  )
}

/** Un réglage enregistré au toucher : l'écran n'attend pas le serveur. */
export function useDiscordSettings(path: string, channel: DiscordChannel) {
  const { errorText } = useLanguage()
  const { queryKey } = discordQuery(path)
  const save = useMutation({
    mutationFn: (settings: Partial<Settings>) => api(path, 'PATCH', settings),
    onMutate: async (settings) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, (old) =>
        old?.channel
          ? { ...old, channel: { ...old.channel, ...settings } }
          : old,
      )
    },
    onError: (error) => {
      toast(errorText(error), 'error')
      queryClient.invalidateQueries({ queryKey })
    },
  })
  return {
    save: save.mutate,
    /** Un interrupteur par moment à annoncer. */
    eventProps: (event: string) => ({
      checked: channel.events.includes(event),
      onClick: () =>
        save.mutate({
          events: channel.events.includes(event)
            ? channel.events.filter((one) => one !== event)
            : [...channel.events, event],
        }),
    }),
  }
}

export function DiscordEvents({
  path,
  channel,
  events,
}: {
  path: string
  channel: DiscordChannel
  events: { id: string; label: string; hint?: string }[]
}) {
  const { eventProps } = useDiscordSettings(path, channel)
  return (
    <div>
      {events.map(({ id, label, hint }) => (
        <Switch hint={hint} key={id} label={label} {...eventProps(id)} />
      ))}
    </div>
  )
}

/** Relier un salon, puis tout ce qui se règle une fois relié. */
export function DiscordPanel({
  path,
  text,
  goesOn,
  onLinked,
  children,
}: {
  path: string
  text: string
  /** Rassure quand le salon ne répond plus. */
  goesOn: string
  onLinked?: () => void
  children: (channel: DiscordChannel) => ReactNode
}) {
  const { t } = useLanguage()
  const [isRelinking, setIsRelinking] = useState(false)
  const data = useDiscord(path)
  if (!data) {
    return null
  }
  const { channel } = data
  if (!channel || isRelinking) {
    return (
      <LinkForm
        onLinked={() => {
          setIsRelinking(false)
          onLinked?.()
        }}
        path={path}
        text={text}
      />
    )
  }
  if (channel.isBroken) {
    return (
      <div className="flex flex-col gap-3.5">
        <DiscordBroken goesOn={goesOn} />
        <Button onClick={() => setIsRelinking(true)}>
          <Link2 aria-hidden />
          {t.discord.linkOther}
        </Button>
      </div>
    )
  }
  return (
    <>
      <Channel channel={channel} path={path} />
      {children(channel)}
    </>
  )
}

/** Le même panneau, dans une fenêtre venue de la droite. */
export function DiscordDialog({
  subject,
  open,
  onClose,
  ...panel
}: {
  /** Le nom du défi ou du run. */
  subject: string
  open: boolean
  onClose: () => void
} & Parameters<typeof DiscordPanel>[0]) {
  const { t } = useLanguage()
  return (
    <Dialog
      close={t.close}
      isDrawer
      onClose={onClose}
      open={open}
      title={t.discord.title}
    >
      <span className="-mt-1.5 mb-3 font-semibold text-muted text-nav">
        {subject}
      </span>
      <DiscordPanel {...panel} />
    </Dialog>
  )
}

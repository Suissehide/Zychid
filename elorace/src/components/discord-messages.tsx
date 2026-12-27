import { Button } from '@zychid/ui/button'
import { Switch } from '@zychid/ui/field'
import { SectionTitle } from '@zychid/ui/layout'
import {
  DiscordBroken,
  type DiscordChannel,
  DiscordDialog,
  DiscordEvents,
  useDiscord,
  useDiscordSettings,
} from '@zychid/ui/site/discord'
import { Page } from '@zychid/ui/site/page'
import { Hash, Link2 } from 'lucide-react'
import { useState } from 'react'

import type { Challenge } from '../api'
import { useLanguage } from '../i18n'

const SentTo = ({ channel }: { channel: string }) => {
  const { t } = useLanguage()
  return (
    <span className="flex min-w-0 items-center gap-1.5 font-bold text-nav">
      <Hash aria-hidden className="shrink-0" size={18} />
      <span className="truncate">{t.discord.sentTo(channel)}</span>
    </span>
  )
}

function Settings({
  path,
  channel,
}: {
  path: string
  channel: DiscordChannel
}) {
  const { t } = useLanguage()
  const { save } = useDiscordSettings(path, channel)
  const { isQuiet, mentions } = channel
  return (
    <>
      <section className="mt-4 flex flex-col gap-2.5">
        <SectionTitle>{t.discord.events}</SectionTitle>
        <DiscordEvents
          channel={channel}
          events={[
            { id: 'start', label: t.discord.start },
            { id: 'lastDay', label: t.discord.lastDay },
            {
              id: 'leader',
              label: t.discord.leader,
              hint: t.discord.leaderHint,
            },
            { id: 'result', label: t.discord.result },
          ]}
          path={path}
        />
      </section>
      <section className="mt-4 flex flex-col gap-2.5">
        <SectionTitle>{t.discord.calm}</SectionTitle>
        <div>
          <Switch
            checked={isQuiet}
            hint={t.discord.quietHint}
            label={t.discord.quiet}
            onClick={() => save({ isQuiet: !isQuiet })}
          />
          <Switch
            checked={mentions}
            hint={t.discord.mentionsHint}
            label={t.discord.mentions}
            onClick={() => save({ mentions: !mentions })}
          />
        </div>
      </section>
    </>
  )
}

/** Dans « Gérer le défi » : l'état du salon, et le panneau pour le régler. */
export function DiscordMessages({ challenge }: { challenge: Challenge }) {
  const { t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const path = `/challenges/${challenge.id}/discord`
  const data = useDiscord(path)
  if (!data) {
    return null
  }
  const { channel } = data
  return (
    <section className="flex flex-col items-start gap-3.5">
      <SectionTitle>{t.discord.title}</SectionTitle>
      {channel?.isBroken && <DiscordBroken goesOn={t.discord.goesOn} />}
      {channel && !channel.isBroken && <SentTo channel={channel.name} />}
      {!channel && <p className="m-0 text-muted text-nav">{t.discord.text}</p>}
      <Button onClick={() => setIsOpen(true)} variant="secondary">
        {!channel && <Link2 aria-hidden />}
        {channel ? t.discord.adjust : t.discord.linkOne}
      </Button>
      <DiscordDialog
        goesOn={t.discord.goesOn}
        onClose={() => setIsOpen(false)}
        open={isOpen}
        path={path}
        subject={challenge.name}
        text={t.discord.text}
      >
        {(linked) => <Settings channel={linked} path={path} />}
      </DiscordDialog>
    </section>
  )
}

/** Un joueur sait où partent les messages, sans rien pouvoir régler. */
export function DiscordNotice({
  challenge: { discord, isOwner, owner },
}: {
  challenge: Challenge
}) {
  const { t } = useLanguage()
  if (!discord || isOwner) {
    return null
  }
  return (
    <Page className="pt-0 pb-8 lg:pt-0 lg:pb-10">
      <section className="flex flex-col gap-3">
        <h2 className="display m-0 text-[28px] leading-7">{t.discord.title}</h2>
        <SentTo channel={discord} />
        <p className="m-0 text-muted text-nav">
          {t.discord.byOwner(owner.displayName)}
        </p>
      </section>
    </Page>
  )
}

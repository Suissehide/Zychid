import { Button } from '@zychid/ui/button'
import { SectionTitle } from '@zychid/ui/layout'
import {
  DiscordDialog,
  DiscordEvents,
  DiscordPanel,
  useDiscord,
} from '@zychid/ui/site/discord'
import { Link2 } from 'lucide-react'
import { useState } from 'react'

import type { Run } from '../api'
import { useLanguage } from '../i18n'

/** Dans mon run : les messages qu'il envoie dans un salon Discord. */
export function DiscordMessages({
  run: { id, name },
}: {
  run: Pick<Run, 'id' | 'name'>
}) {
  const { t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const path = `/runs/${id}/discord`
  const data = useDiscord(path)
  if (!data) {
    return null
  }
  const panel = {
    path,
    text: t.discord.text,
    goesOn: t.discord.goesOn,
    children: (channel: NonNullable<typeof data.channel>) => (
      <div className="flex flex-col gap-2">
        <DiscordEvents
          channel={channel}
          events={[
            { id: 'death', label: t.discord.death },
            { id: 'over', label: t.discord.over },
            { id: 'capture', label: t.discord.capture },
          ]}
          path={path}
        />
        <span className="text-muted text-xs">{t.discord.quiet}</span>
      </div>
    ),
  }
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{t.discord.title}</SectionTitle>
      {data.channel ? (
        <DiscordPanel {...panel} />
      ) : (
        <>
          <p className="m-0 text-muted text-nav">{t.discord.text}</p>
          <Button
            className="self-start"
            onClick={() => setIsOpen(true)}
            variant="secondary"
          >
            <Link2 aria-hidden />
            {t.discord.linkOne}
          </Button>
        </>
      )}
      <DiscordDialog
        {...panel}
        onClose={() => setIsOpen(false)}
        onLinked={() => setIsOpen(false)}
        open={isOpen}
        subject={name}
      />
    </section>
  )
}

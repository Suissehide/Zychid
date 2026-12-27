import type { DiscordClient } from './client'

/** Les salons de « npm run demo » n'existent pas chez Discord. */
export const DEMO_WEBHOOK = 'demo/'
/** Celui-là refuse tout, pour voir l'écran d'un salon supprimé. */
export const DEMO_BROKEN = `${DEMO_WEBHOOK}casse`

/** En développement : les salons de démonstration répondent, les vrais marchent vraiment. */
export const createDemoDiscord = (real: DiscordClient): DiscordClient => {
  const isDemo = (webhook: string) => webhook.startsWith(DEMO_WEBHOOK)
  return {
    check: (webhook) =>
      isDemo(webhook)
        ? Promise.resolve(webhook !== DEMO_BROKEN)
        : real.check(webhook),
    send: (webhook, message) =>
      isDemo(webhook)
        ? Promise.resolve(webhook !== DEMO_BROKEN)
        : real.send(webhook, message),
  }
}

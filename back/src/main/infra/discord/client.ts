const API = 'https://discord.com/api/v10/webhooks'

/** Ce que Discord sait afficher : un cadre de couleur, une image, un bouton. */
export interface DiscordMessage {
  username: string
  /** Seulement pour citer des joueurs. */
  content?: string
  title: string
  text: string
  image?: string
  link?: { label: string; url: string }
  /** Identifiants Discord que le message a le droit de citer. */
  mentions?: string[]
}

export interface DiscordClient {
  /** Le webhook existe-t-il encore ? */
  check(webhook: string): Promise<boolean>
  /** Faux si Discord refuse pour de bon. Une panne passagère lance une erreur. */
  send(webhook: string, message: DiscordMessage): Promise<boolean>
}

const COLOR = 0xf2ee3c

const toBody = (message: DiscordMessage) => {
  const { username, content, title, text, image, link, mentions = [] } = message
  return {
    username,
    content,
    embeds: [
      {
        title,
        url: link?.url,
        description: text,
        color: COLOR,
        thumbnail: image ? { url: image } : undefined,
      },
    ],
    components: link
      ? [{ type: 1, components: [{ type: 2, style: 5, ...link }] }]
      : undefined,
    // Rien d'autre ne prévient quelqu'un, même « @everyone » dans un pseudo.
    allowed_mentions: { parse: [], users: mentions },
  }
}

/** Trop de messages, ou une panne chez eux : à retenter plus tard. */
const isPassing = (status: number) =>
  status >= 500 || status === 429 || status === 408

/** L'adresse contient le secret du salon : elle ne va dans aucune erreur ni aucun journal. */
export function createDiscord(request: typeof fetch = fetch): DiscordClient {
  const call = async (path: string, init?: RequestInit) => {
    const response = await request(`${API}/${path}`, {
      ...init,
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    }).catch(() => {
      throw new Error('Discord ne répond pas')
    })
    if (isPassing(response.status)) {
      throw new Error(`Discord a répondu ${response.status}`)
    }
    return response.status
  }
  const post = (webhook: string, message: DiscordMessage) =>
    call(`${webhook}?with_components=true`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(toBody(message)),
    })
  return {
    check: async (webhook) => (await call(webhook)) < 300,
    async send(webhook, message) {
      const status = await post(webhook, message)
      // Discord n'accepte pas un lien vers une adresse locale : mieux vaut le message sans lien que rien.
      const isLinkRefused = status === 400 && message.link
      return isLinkRefused
        ? (await post(webhook, { ...message, link: undefined })) < 300
        : status < 300
    },
  }
}

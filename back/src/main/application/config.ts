import { z } from 'zod'

const provider = (env: NodeJS.ProcessEnv, prefix: string) => {
  const clientId = env[`${prefix}_CLIENT_ID`]
  const clientSecret = env[`${prefix}_CLIENT_SECRET`]
  return clientId && clientSecret ? { clientId, clientSecret } : undefined
}

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  HOST: z.string().default('127.0.0.1'),
  PORT: z.coerce.number().int().default(3020),
  NODE_ENV: z.string().default('development'),
  SITE_ORIGINS: z
    .string()
    .transform((value) => value.split(',').map((origin) => origin.trim()))
    .pipe(z.array(z.url()).min(1)),
  OPEN_SIGNUP: z.stringbool().default(false),
  DEV_LOGIN: z.stringbool().default(false),
  SMTP_URL: z.string().default(''),
  MAIL_FROM: z.string().default(''),
  RIOT_KEY_NUZLOL: z.string().default(''),
  RIOT_KEY_ELORACE: z.string().default(''),
  RIOT_KEY_TFT: z.string().default(''),
})

export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  const parsed = envSchema.parse(env)
  if (parsed.DEV_LOGIN && parsed.NODE_ENV === 'production') {
    throw new Error('DEV_LOGIN est interdit en production')
  }
  return {
    databaseUrl: parsed.DATABASE_URL,
    host: parsed.HOST,
    port: parsed.PORT,
    isProduction: parsed.NODE_ENV === 'production',
    siteOrigins: parsed.SITE_ORIGINS.map((origin) => new URL(origin).origin),
    openSignup: parsed.OPEN_SIGNUP,
    devLogin: parsed.DEV_LOGIN,
    mail:
      parsed.SMTP_URL && parsed.MAIL_FROM
        ? { smtpUrl: parsed.SMTP_URL, from: parsed.MAIL_FROM }
        : undefined,
    riotKey: parsed.RIOT_KEY_NUZLOL,
    riotKeyElorace: parsed.RIOT_KEY_ELORACE,
    riotKeyTft: parsed.RIOT_KEY_TFT,
    providers: {
      discord: provider(env, 'DISCORD'),
      google: provider(env, 'GOOGLE'),
    },
    twitch: provider(env, 'TWITCH'),
  }
}

export type Config = ReturnType<typeof loadConfig>

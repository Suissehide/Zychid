import { execFileSync } from 'node:child_process'

import { loadConfig } from '../../main/application/config'
import { createProfiles } from '../../main/domain/elorace/profiles'
import { createPrisma } from '../../main/infra/orm/prisma'
import { buildServer } from '../../main/interfaces/http/server'

// Les tests vident les tables : seule une base de test est acceptée.
const databaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://zychid:zychid@127.0.0.1:5471/zychid_test'
if (!new URL(databaseUrl).pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL doit nommer une base en _test')
}

const SITE = 'https://nuzlol.test'
const EMAIL = 'nyxelle@exemple.fr'
const PASSWORD = 'zyra-au-support'
const prisma = createPrisma(databaseUrl)
const sendMail = jest.fn(() => Promise.resolve())

const build = (env = {}, options = {}) => {
  const unused = () => Promise.reject(new Error('inutile ici'))
  return buildServer({
    config: loadConfig({
      DATABASE_URL: databaseUrl,
      SITE_ORIGINS: SITE,
      ...env,
    }),
    prisma,
    oauth: {},
    sendMail,
    discord: {
      check: () => Promise.resolve(false),
      send: () => Promise.resolve(false),
    },
    champions: unused,
    tft: unused,
    items: unused,
    profiles: createProfiles(prisma, undefined, () => undefined),
    ...options,
  })
}
let app: Awaited<ReturnType<typeof build>>

type Cookies = Record<string, string>
type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'
const call = async (
  method: Method,
  path: string,
  payload?: object,
  cookies: Cookies = {},
) => {
  const response = await app.inject({
    method,
    url: `/api${path}`,
    headers: { host: 'nuzlol.test', origin: SITE },
    payload,
    cookies,
  })
  return {
    status: response.statusCode,
    error: response.body && response.json().error,
    body: response.body && response.json(),
    cookies: Object.fromEntries(
      response.cookies.map(({ name, value }) => [name, value]),
    ) as Cookies,
  }
}

const signUp = (over = {}) =>
  call('POST', '/auth/password/sign-up', {
    email: EMAIL,
    password: PASSWORD,
    displayName: 'Nyxelle',
    locale: 'fr',
    invite: 'CODE',
    ...over,
  })
const signIn = (email = EMAIL, password = PASSWORD) =>
  call('POST', '/auth/password/sign-in', { email, password })
const invite = (maxUses = 1) =>
  prisma.invite.create({
    data: { code: 'CODE', maxUses, expiresAt: new Date(Date.now() + 60_000) },
  })

/** Demande un lien et rend le jeton reçu par e-mail. */
const askReset = async () => {
  const { status } = await call('POST', '/auth/password/forgot', {
    email: EMAIL,
  })
  expect(status).toBe(204)
  await new Promise((resolve) => setTimeout(resolve, 100))
  const [mail] = (sendMail.mock.lastCall ?? []) as unknown as [
    { to: string; text: string }?,
  ]
  return mail?.text.match(/https:\S+\?jeton=(\S+)/)?.[1] ?? ''
}
const reset = (token: string, password = 'un-tout-autre-secret') =>
  call('POST', '/auth/password/reset', { token, password })

beforeAll(() => {
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
  })
}, 60_000)
beforeEach(async () => {
  await prisma.$executeRaw`TRUNCATE "User", "Invite" CASCADE`
  sendMail.mockClear()
  app = await build()
})
afterEach(() => app.close())
afterAll(() => prisma.$disconnect())

describe('inscription', () => {
  test('avec un code, ouvre une session et ne garde pas le mot de passe', async () => {
    await invite()
    const { status, cookies } = await signUp({ email: ' NYXELLE@Exemple.fr ' })
    expect(status).toBe(204)
    expect((await call('GET', '/me', undefined, cookies)).body).toEqual({
      id: expect.any(String),
      displayName: 'Nyxelle',
      avatarUrl: null,
      locale: 'fr',
      providers: ['email'],
      email: EMAIL,
    })
    const [identity] = await prisma.identity.findMany()
    expect(identity?.passwordHash).not.toContain(PASSWORD)
  })

  test('refusée sans code valide', async () => {
    expect(await signUp()).toMatchObject({ status: 403, error: 'invitation' })
    expect(await prisma.user.count()).toBe(0)
  })

  test('une adresse déjà prise ne consomme pas l’invitation', async () => {
    await invite(2)
    await signUp()
    expect(await signUp()).toMatchObject({
      status: 409,
      error: 'adresse-prise',
    })
    expect((await prisma.invite.findFirst())?.uses).toBe(1)
    expect(await prisma.user.count()).toBe(1)
  })

  test.each([
    ['adresse fausse', { email: 'nyxelle' }],
    ['mot de passe court', { password: 'neuf-char' }],
    ['pseudo vide', { displayName: ' ' }],
  ])('refusée : %s', async (_, over) => {
    await invite()
    expect((await signUp(over)).status).toBe(400)
  })
})

describe('connexion', () => {
  test('même réponse pour un mauvais mot de passe et une adresse inconnue', async () => {
    await invite()
    await signUp()
    expect((await signIn()).status).toBe(204)
    expect((await signIn('Nyxelle@exemple.fr')).status).toBe(204)
    const refused = { status: 401, error: 'identifiants' }
    expect(await signIn(EMAIL, 'pas-le-bon-du-tout')).toMatchObject(refused)
    expect(await signIn('autre@exemple.fr')).toMatchObject(refused)
  })

  test('les essais à la chaîne sont bloqués', async () => {
    for (let count = 0; count < 10; count += 1) {
      expect((await signIn()).status).toBe(401)
    }
    expect(await signIn()).toMatchObject({ status: 429, error: 'trop-vite' })
  })
})

describe('mot de passe oublié', () => {
  test('le lien sert une fois et ferme les autres sessions', async () => {
    await invite()
    const { cookies } = await signUp()
    const token = await askReset()
    expect(JSON.stringify(await prisma.identity.findMany())).not.toContain(
      token,
    )
    const done = await reset(token)
    expect(done.status).toBe(204)
    expect((await call('GET', '/me', undefined, cookies)).status).toBe(401)
    expect((await call('GET', '/me', undefined, done.cookies)).status).toBe(200)
    expect((await signIn()).status).toBe(401)
    expect(await reset(token)).toMatchObject({
      status: 410,
      error: 'lien-expire',
    })
  })

  test('un lien expiré ne change rien', async () => {
    await invite()
    await signUp()
    const token = await askReset()
    await prisma.identity.updateMany({ data: { resetExpiresAt: new Date(0) } })
    expect((await reset(token)).status).toBe(410)
    expect((await signIn()).status).toBe(204)
  })

  test('un seul e-mail par minute, et aucun à une adresse inconnue', async () => {
    await askReset()
    expect(sendMail).not.toHaveBeenCalled()
    await invite()
    await signUp()
    await askReset()
    await askReset()
    expect(sendMail).toHaveBeenCalledTimes(1)
  })

  test('coupé sans serveur d’envoi', async () => {
    await app.close()
    app = await build({}, { sendMail: undefined })
    const { body } = await call('GET', '/auth/providers')
    expect(body.passwordReset).toBe(false)
    const { status } = await call('POST', '/auth/password/forgot', {
      email: EMAIL,
    })
    expect(status).toBe(404)
  })
})

describe('mon compte', () => {
  const player = async () => {
    const user = await prisma.user.create({
      data: {
        displayName: 'Torvak',
        identities: { create: { provider: 'discord', subject: '42' } },
      },
    })
    const { openSession } = await import('../../main/domain/sessions')
    return {
      '__Host-zychid-session': await openSession(prisma, user.id),
    }
  }
  const credentials = { email: EMAIL, password: PASSWORD }

  test('un joueur Discord ajoute l’e-mail, puis peut délier Discord', async () => {
    const cookies = await player()
    expect(
      (await call('POST', '/me/password', credentials, cookies)).status,
    ).toBe(204)
    expect(
      (await call('POST', '/me/password', credentials, cookies)).error,
    ).toBe('deja-un-mot-de-passe')
    const { body } = await call(
      'DELETE',
      '/me/providers/discord',
      undefined,
      cookies,
    )
    expect(body.providers).toEqual(['email'])
    const last = await call('DELETE', '/me/providers/email', undefined, cookies)
    expect(last.error).toBe('seule-connexion')
    expect((await signIn()).status).toBe(204)
  })

  test('une adresse déjà prise est refusée', async () => {
    await invite()
    await signUp()
    expect(
      (await call('POST', '/me/password', credentials, await player())).error,
    ).toBe('adresse-prise')
  })

  test('changer demande l’ancien et déconnecte les autres appareils', async () => {
    await invite()
    const { cookies } = await signUp()
    const other = (await signIn()).cookies
    const password = 'un-tout-autre-secret'
    const change = (current: string) =>
      call('PATCH', '/me/password', { current, password }, cookies)
    expect((await change('pas-le-bon')).error).toBe('mot-de-passe')
    expect((await change(PASSWORD)).status).toBe(204)
    expect((await call('GET', '/me', undefined, cookies)).status).toBe(200)
    expect((await call('GET', '/me', undefined, other)).status).toBe(401)
    expect((await signIn(EMAIL, password)).status).toBe(204)
  })
})

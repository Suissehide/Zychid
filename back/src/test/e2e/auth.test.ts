import { execFileSync } from 'node:child_process'

import { loadConfig } from '../../main/application/config'
import { createProfiles } from '../../main/domain/elorace/profiles'
import type { Profile } from '../../main/infra/oauth/providers'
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
const HOST = 'nuzlol.test'
const prisma = createPrisma(databaseUrl)

let profile: Profile
let fetchProfile: jest.Mock

const build = (env = {}) => {
  const client = {
    authorizeUrl: ({ state }: { state: string }) =>
      `https://provider.test/?state=${state}`,
    fetchProfile,
  }
  return buildServer({
    config: loadConfig({
      DATABASE_URL: databaseUrl,
      SITE_ORIGINS: `${SITE},https://elorace.test`,
      ...env,
    }),
    prisma,
    oauth: { discord: client, google: client },
    discord: {
      check: () => Promise.resolve(false),
      send: () => Promise.resolve(false),
    },
    champions: () => Promise.reject(new Error('inutile ici')),
    tft: () => Promise.reject(new Error('inutile ici')),
    items: () => Promise.reject(new Error('inutile ici')),
    profiles: createProfiles(prisma, undefined, () => undefined),
  })
}
let app: Awaited<ReturnType<typeof build>>

type Cookies = Record<string, string>
const cookiesOf = (response: {
  cookies: { name: string; value: string }[]
}): Cookies =>
  Object.fromEntries(response.cookies.map((c) => [c.name, c.value]))

const connect = async ({
  provider = 'discord',
  invite = '',
  cookies = {} as Cookies,
  query = 'code=abc',
  next = '',
  forgeState = false,
} = {}) => {
  const start = await app.inject({
    url: `/api/auth/${provider}/start?${new URLSearchParams({ invite, ...(next && { next }) })}`,
    headers: { host: HOST },
    cookies,
  })
  const state = forgeState
    ? 'faux'
    : new URL(start.headers.location as string).searchParams.get('state')
  return app.inject({
    url: `/api/auth/${provider}/callback?${query}&state=${state}`,
    headers: { host: HOST },
    cookies: { ...cookies, ...cookiesOf(start) },
  })
}

const invite = (over = {}) =>
  prisma.invite.create({
    data: {
      code: 'NOEL',
      maxUses: 1,
      expiresAt: new Date(Date.now() + 60_000),
      ...over,
    },
  })

const me = (cookies: Cookies) =>
  app.inject({ url: '/api/me', headers: { host: HOST }, cookies })

beforeAll(() => {
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
  })
}, 60_000)

beforeEach(async () => {
  await prisma.$executeRaw`TRUNCATE "User", "Invite" CASCADE`
  profile = { subject: '42', displayName: 'Léo', avatarUrl: null }
  fetchProfile = jest.fn(() => Promise.resolve(profile))
  app = await build()
})

afterEach(() => app.close())
afterAll(() => prisma.$disconnect())

describe('inscription', () => {
  test('avec un code valide, ouvre une session protégée', async () => {
    await invite()
    const response = await connect({ invite: 'NOEL' })
    expect(response.headers.location).toBe('/')

    const session = response.cookies.find(
      (c) => c.name === '__Host-zychid-session',
    )
    expect(session).toMatchObject({ httpOnly: true, secure: true, path: '/' })
    expect(session?.domain).toBeUndefined()

    const body = (await me(cookiesOf(response))).json()
    expect(body).toMatchObject({
      displayName: 'Léo',
      locale: 'fr',
      providers: ['discord'],
    })
  })

  test.each([
    ['absent', '', {}],
    ['inconnu', 'AUTRE', {}],
    ['épuisé', 'NOEL', { uses: 1 }],
    ['expiré', 'NOEL', { expiresAt: new Date(0) }],
  ])('refusée avec un code %s', async (_, code, over) => {
    await invite(over)
    const response = await connect({ invite: code })
    expect(response.headers.location).toMatch(
      /^\/inscription\?erreur=invitation(&|$)/,
    )
    expect(await prisma.user.count()).toBe(0)
  })

  test('deux inscriptions simultanées ne partagent pas la dernière place', async () => {
    await invite()
    fetchProfile
      .mockResolvedValueOnce({ ...profile, subject: 'a' })
      .mockResolvedValueOnce({ ...profile, subject: 'b' })
    await Promise.all([
      connect({ invite: 'NOEL' }),
      connect({ invite: 'NOEL' }),
    ])
    expect(await prisma.user.count()).toBe(1)
  })

  test('sans code quand l’inscription est ouverte', async () => {
    await app.close()
    app = await build({ OPEN_SIGNUP: 'true' })
    expect((await connect()).headers.location).toBe('/')
  })
})

describe('retour après la connexion', () => {
  test.each([
    ['/compte', '/compte'],
    ['/defis?onglet=termines', '/defis?onglet=termines'],
    ['/lier?retour=%2Fi%2Fabc-1', '/lier?retour=%2Fi%2Fabc-1'],
    ['//ailleurs.test', '/'],
    ['/\\ailleurs.test', '/'],
    ['https://ailleurs.test', '/'],
    ['/compte\r\nx: y', '/'],
  ])('%j mène à %s', async (next, expected) => {
    await invite()
    const response = await connect({ invite: 'NOEL', next })
    expect(response.headers.location).toBe(expected)
  })

  test('un échec garde l’invitation et la page demandée', async () => {
    const response = await connect({
      invite: 'NOEL',
      next: '/i/NOEL',
      query: 'error=access_denied',
    })
    expect(response.headers.location).toBe(
      '/connexion?erreur=annulee&invitation=NOEL&retour=%2Fi%2FNOEL',
    )
  })
})

describe('connexion', () => {
  test('un joueur déjà inscrit revient sans code', async () => {
    await invite()
    await connect({ invite: 'NOEL' })
    expect((await connect()).headers.location).toBe('/')
    expect(await prisma.user.count()).toBe(1)
  })

  test('connecté, Google s’ajoute au même compte', async () => {
    await invite()
    const cookies = cookiesOf(await connect({ invite: 'NOEL' }))
    const response = await connect({ provider: 'google', cookies })
    expect(response.headers.location).toBe('/compte')
    expect((await me(cookies)).json().providers.sort()).toEqual([
      'discord',
      'google',
    ])
  })

  test('une connexion déjà prise par un autre joueur est refusée', async () => {
    await invite({ maxUses: 2 })
    await connect({ invite: 'NOEL' })
    profile = { ...profile, subject: '43' }
    const cookies = cookiesOf(await connect({ invite: 'NOEL' }))
    profile = { ...profile, subject: '42' }
    const response = await connect({ cookies })
    expect(response.headers.location).toBe('/connexion?erreur=deja-lie')
  })

  test('un retour forgé n’interroge pas le fournisseur', async () => {
    const response = await connect({ forgeState: true })
    expect(response.headers.location).toBe('/connexion?erreur=expiree')
    expect(fetchProfile).not.toHaveBeenCalled()
  })

  test('annulation et panne du fournisseur', async () => {
    const cancelled = await connect({ query: 'error=access_denied' })
    expect(cancelled.headers.location).toBe('/connexion?erreur=annulee')
    fetchProfile.mockRejectedValueOnce(new Error('panne'))
    const down = await connect()
    expect(down.headers.location).toBe('/connexion?erreur=fournisseur')
  })
})

describe('session', () => {
  const signedIn = async () => {
    await invite()
    return cookiesOf(await connect({ invite: 'NOEL' }))
  }
  const send = (
    method: 'POST' | 'PATCH' | 'DELETE',
    url: string,
    cookies: Cookies,
    origin = SITE,
    payload?: object,
  ) =>
    app.inject({
      method,
      url,
      cookies,
      headers: { host: HOST, origin },
      payload,
    })

  test('sans session ou expirée, /me répond 401', async () => {
    expect((await me({})).statusCode).toBe(401)
    const cookies = await signedIn()
    await prisma.session.updateMany({ data: { expiresAt: new Date(0) } })
    expect((await me(cookies)).statusCode).toBe(401)
  })

  test('la déconnexion invalide le jeton', async () => {
    const cookies = await signedIn()
    const response = await send('POST', '/api/auth/sign-out', cookies)
    expect(response.statusCode).toBe(204)
    expect((await me(cookies)).statusCode).toBe(401)
  })

  test('un autre sous-domaine ne peut pas agir à la place du joueur', async () => {
    const cookies = await signedIn()
    const response = await send(
      'DELETE',
      '/api/me',
      cookies,
      'https://autre.test',
    )
    expect(response.statusCode).toBe(403)
    expect(await prisma.user.count()).toBe(1)
  })

  test('modifie puis supprime le compte', async () => {
    const cookies = await signedIn()
    const body = { displayName: ' Zed ', locale: 'en' }
    const updated = await send('PATCH', '/api/me', cookies, SITE, body)
    expect(updated.json()).toMatchObject({ displayName: 'Zed', locale: 'en' })
    const empty = await send('PATCH', '/api/me', cookies, SITE, {
      displayName: ' ',
    })
    expect(empty.statusCode).toBe(400)

    await send('DELETE', '/api/me', cookies)
    expect(await prisma.identity.count()).toBe(0)
    expect((await me(cookies)).statusCode).toBe(401)
  })

  test('une adresse inconnue est refusée', async () => {
    const response = await app.inject({
      url: '/api/me',
      headers: { host: 'ailleurs.test' },
    })
    expect(response.statusCode).toBe(421)
  })
})

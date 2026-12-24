import { createOAuthClients } from '../../main/infra/oauth/providers'

const credentials = { clientId: 'id', clientSecret: 'secret' }
const clients = createOAuthClients({
  discord: credentials,
  google: credentials,
})
const redirectUri = 'https://nuzlol.test/api/auth/discord/callback'
const params = { redirectUri, code: 'abc', codeVerifier: 'verif' }

const answer = (body: object, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }))
const mockFetch = jest.spyOn(globalThis, 'fetch')
afterEach(() => mockFetch.mockReset())

test('un fournisseur sans identifiants est absent', () => {
  const only = createOAuthClients({ discord: credentials, google: undefined })
  expect(Object.keys(only)).toEqual(['discord'])
})

test('l’adresse d’autorisation porte state, PKCE et retour', () => {
  const url = new URL(
    clients.discord?.authorizeUrl({
      redirectUri,
      state: 's',
      codeChallenge: 'c',
    }) ?? '',
  )
  expect(Object.fromEntries(url.searchParams)).toEqual({
    client_id: 'id',
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'identify',
    state: 's',
    code_challenge: 'c',
    code_challenge_method: 'S256',
  })
})

test('lit un profil Discord, avec ou sans nom affiché', async () => {
  mockFetch
    .mockReturnValueOnce(answer({ access_token: 't' }))
    .mockReturnValueOnce(
      answer({ id: '1', username: 'leo', global_name: null, avatar: 'x' }),
    )
  expect(await clients.discord?.fetchProfile(params)).toEqual({
    subject: '1',
    displayName: 'leo',
    avatarUrl: 'https://cdn.discordapp.com/avatars/1/x.png',
  })
  const body = mockFetch.mock.calls[0]?.[1]?.body as URLSearchParams
  expect(body.get('code_verifier')).toBe('verif')
})

test('lit un profil Google', async () => {
  mockFetch
    .mockReturnValueOnce(answer({ access_token: 't' }))
    .mockReturnValueOnce(answer({ sub: '2', name: 'Léo' }))
  expect(await clients.google?.fetchProfile(params)).toEqual({
    subject: '2',
    displayName: 'Léo',
    avatarUrl: null,
  })
})

test('un refus du fournisseur est une erreur', async () => {
  mockFetch.mockReturnValueOnce(answer({}, 400))
  await expect(clients.discord?.fetchProfile(params)).rejects.toThrow('400')
})

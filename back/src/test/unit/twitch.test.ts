import { createTwitch } from '../../main/infra/twitch/client'

const answer = (body: object, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }))
const mockFetch = jest.spyOn(globalThis, 'fetch')
beforeEach(() => mockFetch.mockReset())
const create = () => createTwitch({ clientId: 'id', clientSecret: 'secret' })
const urls = () => mockFetch.mock.calls.map(([url]) => String(url))

const stream = (id: string, over: object = {}) => ({
  user_id: id,
  user_login: `chaine_${id}`,
  game_name: 'League of Legends',
  title: ' Salut ',
  viewer_count: 3,
  started_at: '2026-12-27T10:00:00Z',
  thumbnail_url: 'https://image.test/{width}x{height}.jpg',
  ...over,
})

test('demande l’accès sans aucune permission', () => {
  const url = new URL(
    create().link?.authorizeUrl({
      redirectUri: 'https://elorace.test/api/twitch/callback',
      state: 's',
    }) ?? '',
  )
  expect(Object.fromEntries(url.searchParams)).toEqual({
    client_id: 'id',
    redirect_uri: 'https://elorace.test/api/twitch/callback',
    response_type: 'code',
    scope: '',
    state: 's',
    force_verify: 'true',
  })
})

test('lit la chaîne, puis rend le jeton du joueur', async () => {
  mockFetch
    .mockReturnValueOnce(answer({ access_token: 'joueur' }))
    .mockReturnValueOnce(answer({ data: [{ id: '1', login: 'leo_tilt' }] }))
    .mockReturnValueOnce(answer({}))
  expect(
    await create().link?.fetchChannel({ redirectUri: 'r', code: 'c' }),
  ).toEqual({ id: '1', login: 'leo_tilt' })
  expect(urls()[2]).toBe('https://id.twitch.tv/oauth2/revoke')
  const body = mockFetch.mock.calls[2]?.[1]?.body as URLSearchParams
  expect(body.get('token')).toBe('joueur')
})

test('ne garde que LoL et TFT, par paquets de cent chaînes', async () => {
  mockFetch
    .mockReturnValueOnce(answer({ access_token: 'site' }))
    .mockReturnValueOnce(
      answer({
        data: [
          stream('1'),
          stream('2', { game_name: 'Just Chatting' }),
          stream('3', { game_name: 'Teamfight Tactics' }),
        ],
      }),
    )
    .mockReturnValueOnce(answer({ data: [] }))
  const ids = Array.from({ length: 101 }, (_, index) => String(index))
  const streams = await create().streams(ids)
  expect(streams.map(({ channelId, game }) => [channelId, game])).toEqual([
    ['1', 'lol'],
    ['3', 'tft'],
  ])
  expect(streams[0]).toMatchObject({
    title: 'Salut',
    thumbnail: 'https://image.test/640x360.jpg',
  })
  const counts = urls()
    .slice(1)
    .map((url) => new URL(url).searchParams.getAll('user_id').length)
  expect(counts).toEqual([100, 1])
})

test('sans chaîne à lire, n’appelle pas Twitch', async () => {
  expect(await create().streams([])).toEqual([])
  expect(mockFetch).not.toHaveBeenCalled()
})

test('un jeton refusé est remplacé au prochain essai', async () => {
  const twitch = create()
  mockFetch
    .mockReturnValueOnce(answer({ access_token: 'vieux' }))
    .mockReturnValueOnce(answer({}, 401))
    .mockReturnValueOnce(answer({ access_token: 'neuf' }))
    .mockReturnValueOnce(answer({ data: [] }))
  await expect(twitch.streams(['1'])).rejects.toThrow('401')
  await twitch.streams(['1'])
  expect(mockFetch.mock.calls[3]?.[1]?.headers).toMatchObject({
    authorization: 'Bearer neuf',
  })
})

test('le jeton du site est vérifié toutes les heures', async () => {
  const now = jest.spyOn(Date, 'now')
  const twitch = create()
  mockFetch
    .mockReturnValueOnce(answer({ access_token: 'site' }))
    .mockReturnValueOnce(answer({ data: [] }))
    .mockReturnValueOnce(answer({}))
    .mockReturnValueOnce(answer({ data: [] }))
  await twitch.streams(['1'])
  now.mockReturnValue(Date.now() + 3_600_001)
  await twitch.streams(['1'])
  now.mockRestore()
  expect(urls()[2]).toBe('https://id.twitch.tv/oauth2/validate')
  expect(mockFetch).toHaveBeenCalledTimes(4)
})

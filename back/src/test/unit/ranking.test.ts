import {
  gains,
  type Played,
  pointsOf,
  type Racer,
  type Reading,
  type Rules,
  standings,
  teamsWithMoves,
  withMoves,
} from '../../main/domain/elorace/ranking'

const HOUR = 3_600_000
const DAY = 24 * HOUR

const rules = (over: Partial<Rules> = {}): Rules => ({
  game: 'lol',
  startsAt: 0,
  endsAt: 30 * DAY,
  maxGames: 100,
  rankBy: 'final',
  ...over,
})
const read = (
  at: number,
  leaguePoints: number | null,
  division = 'III',
  tier = 'GOLD',
): Reading =>
  leaguePoints === null
    ? { at, tier: null, division: null, leaguePoints: null }
    : { at, tier, division, leaguePoints }

let next = 0
const game = (endedAt: number, win = true, over = {}): Played => ({
  matchId: `EUW1_${++next}`,
  win,
  remake: false,
  duration: 1800,
  startedAt: endedAt - HOUR / 2,
  endedAt,
  ...over,
})
const racer = (
  id: string,
  readings: Reading[],
  games: Played[] = [],
  joinedAt = -DAY,
): Racer => ({ id, joinedAt, accounts: [{ id, readings, games }] })

test('un rang devient un nombre de LP, du Fer au Challenger', () => {
  expect(pointsOf(read(0, 0, 'IV', 'IRON'))).toBe(0)
  expect(pointsOf(read(0, 58))).toBe(1358)
  expect(pointsOf(read(0, 20, 'I', 'MASTER'))).toBe(2820)
  expect(pointsOf(read(0, 900, 'I', 'CHALLENGER'))).toBe(3700)
  expect(pointsOf(read(0, null))).toBeNull()
})

describe('classement', () => {
  const now = 10 * DAY

  test('rang final : le plus haut gagne, peu importe le départ', () => {
    const rows = standings(
      rules(),
      [
        racer('leo', [read(1, 0, 'IV'), read(DAY, 90)], [game(DAY - HOUR)]),
        racer('mira', [read(1, 80, 'II'), read(DAY, 60, 'II')]),
      ],
      now,
    )
    expect(rows.map((row) => [row.id, row.place, row.gain])).toEqual([
      ['mira', 1, -20],
      ['leo', 2, 190],
    ])
  })

  test('progression : le plus de LP pris gagne', () => {
    const rows = standings(
      rules({ rankBy: 'progress' }),
      [
        racer('mira', [read(1, 80, 'II'), read(DAY, 90, 'II')]),
        racer('leo', [read(1, 0, 'IV'), read(DAY, 90)]),
      ],
      now,
    )
    expect(rows.map((row) => row.id)).toEqual(['leo', 'mira'])
  })

  test('à égalité, le winrate tranche, sinon ils partagent la place', () => {
    const level = [read(1, 50)]
    const rows = standings(
      rules(),
      [
        racer('noe', level, [game(HOUR), game(2 * HOUR, false)]),
        racer('ines', level, [game(HOUR)]),
        racer('tom', level, [game(HOUR), game(2 * HOUR, false)]),
        racer('max', [read(1, 10)]),
      ],
      now,
    )
    expect(rows.map((row) => [row.id, row.place])).toEqual([
      ['ines', 1],
      ['noe', 2],
      ['tom', 2],
      ['max', 4],
    ])
  })

  test('un joueur non classé attend en bas, puis part de son premier rang', () => {
    const [ranked, waiting] = standings(
      rules(),
      [
        racer('eliott', [read(1, null)], [game(HOUR)]),
        racer('leo', [read(1, 10)]),
      ],
      now,
    )
    expect(ranked?.id).toBe('leo')
    expect(waiting).toMatchObject({ place: null, gain: null, wins: 1 })
    const [placed] = standings(
      rules(),
      [racer('eliott', [read(1, null), read(DAY, 40), read(2 * DAY, 60)])],
      now,
    )
    expect(placed).toMatchObject({ place: 1, gain: 20 })
  })

  test('au maximum de parties, le rang et le bilan sont bloqués', () => {
    const [row] = standings(
      rules({ maxGames: 2 }),
      [
        racer(
          'noe',
          [read(1, 0), read(3 * HOUR, 20), read(5 * HOUR, 40), read(DAY, 90)],
          [game(2 * HOUR), game(4 * HOUR), game(10 * HOUR)],
        ),
      ],
      now,
    )
    expect(row).toMatchObject({ isFull: true, wins: 2, gain: 40 })
    expect(row?.rank?.leaguePoints).toBe(40)
  })

  test('après la fin, plus rien ne bouge', () => {
    const end = 5 * DAY
    const one = racer(
      'leo',
      [read(1, 0), read(DAY, 20), read(end + HOUR, 45), read(end + DAY, 90)],
      // La première finit juste avant la fin et n'est lue qu'après.
      [game(end - 60_000), game(end + 5 * HOUR)],
    )
    const [row] = standings(rules({ endsAt: end }), [one], now)
    expect(row).toMatchObject({ wins: 1, gain: 45 })
    const idle = racer('mira', [read(1, 0), read(DAY, 20), read(end + 1, 0)])
    expect(standings(rules({ endsAt: end }), [idle], now)[0]?.gain).toBe(20)
  })

  test('les parties d’avant le départ ou d’avant l’arrivée ne comptent pas', () => {
    const before = [game(-HOUR), game(HOUR / 4), game(2 * DAY)]
    const [row] = standings(
      rules(),
      [racer('leo', [read(-DAY, 0), read(1, 30), read(3 * DAY, 50)], before)],
      now,
    )
    expect(row).toMatchObject({ wins: 1, gain: 20 })
    const late = racer('max', [read(DAY, 10)], [game(HOUR)], DAY)
    expect(standings(rules(), [late], now)[0]?.wins).toBe(0)
  })

  test('sans lecture au départ, le rang de l’inscription sert de départ', () => {
    const [row] = standings(
      rules(),
      [racer('leo', [read(-DAY, 10), read(2 * DAY, 70)], [game(DAY)])],
      now,
    )
    expect(row?.gain).toBe(60)
  })

  test('chaque compte a sa ligne et son maximum de parties', () => {
    const accounts = [
      { id: 'soir', readings: [read(1, 10)], games: [game(HOUR)] },
      {
        id: 'main',
        readings: [read(1, 10, 'I')],
        games: [game(2 * HOUR), game(3 * HOUR, false), game(4 * HOUR)],
      },
    ]
    const rows = standings(
      rules({ maxGames: 2 }),
      [{ id: 'leo', joinedAt: -1, accounts }],
      now,
    )
    expect(rows).toMatchObject([
      { id: 'main', userId: 'leo', place: 1, wins: 1, losses: 1, isFull: true },
      { id: 'soir', userId: 'leo', place: 2, wins: 1, losses: 0 },
    ])
  })

  test('un joueur sans compte garde une ligne vide', () => {
    const lost = { id: 'leo', joinedAt: -1, accounts: [] }
    expect(standings(rules(), [lost], now)).toMatchObject([
      { id: 'leo', userId: 'leo', place: null, wins: 0 },
    ])
  })

  test('les remakes ne comptent pas et la série suit les dernières parties', () => {
    const [row] = standings(
      rules(),
      [
        racer(
          'leo',
          [read(1, 10)],
          [
            game(HOUR, false),
            game(2 * HOUR),
            game(3 * HOUR),
            game(4 * HOUR, false, { remake: true }),
          ],
        ),
      ],
      now,
    )
    expect(row).toMatchObject({ wins: 2, losses: 1, streak: 2 })
  })

  test('garde le plus haut rang atteint', () => {
    const [row] = standings(
      rules(),
      [racer('leo', [read(1, 10), read(DAY, 90), read(2 * DAY, 30)])],
      now,
    )
    expect(row?.best?.leaguePoints).toBe(90)
  })

  test('dit qui a gagné ou perdu une place depuis la veille', () => {
    const racers = [
      racer('leo', [read(1, 10), read(now - HOUR, 60)]),
      racer('mira', [read(1, 40)]),
    ]
    const moves = withMoves(rules(), racers, now).map((r) => [r.id, r.move])
    expect(moves).toEqual([
      ['leo', 1],
      ['mira', -1],
    ])
  })
})

describe('équipes', () => {
  const now = 10 * DAY
  const five = () => [1, 2, 3, 4, 5].map((day) => game(day * DAY))
  const teams = [
    { id: 'hardstuck', memberIds: ['leo', 'jade'] },
    { id: 'tilt', memberIds: ['mira', 'eliott'] },
    { id: 'vide', memberIds: [] },
  ]
  const rank = (over: Partial<Rules>, racers: Racer[]) =>
    teamsWithMoves(rules(over), racers, teams, now)

  test('progression : la somme des LP, un non classé vaut zéro', () => {
    const rows = rank({ rankBy: 'progress' }, [
      racer('leo', [read(1, 0), read(DAY, 80)]),
      racer('jade', [read(1, 50), read(DAY, 20)]),
      racer('mira', [read(1, 0, 'IV'), read(DAY, 70, 'IV')]),
      racer('eliott', [read(1, null)]),
    ])
    expect(rows.map((row) => [row.id, row.place, row.total])).toEqual([
      ['tilt', 1, 70],
      ['hardstuck', 2, 50],
      ['vide', null, 0],
    ])
  })

  test('rang final : la moyenne, sans l’équipe d’un joueur non classé', () => {
    const racers = [
      racer('leo', [read(1, 80)], five()),
      racer('jade', [read(1, 20)], five()),
      racer('mira', [read(1, 90, 'I')], five()),
    ]
    const waiting = rank({}, [
      ...racers,
      racer('eliott', [read(1, null)], five()),
    ])
    expect(waiting.map((row) => [row.id, row.place, row.points])).toEqual([
      ['hardstuck', 1, 1350],
      ['tilt', null, null],
      ['vide', null, null],
    ])
  })

  test('rang final : un joueur compte après cinq parties', () => {
    const [first] = rank({}, [
      racer('leo', [read(1, 20)], five()),
      racer('jade', [read(1, 90, 'I')], five().slice(1)),
    ])
    expect(first).toMatchObject({ points: 1320, counted: ['leo'] })
    // Un défi plus court que ça n'en demande pas plus que son maximum.
    const [short] = rank({ maxGames: 2 }, [
      racer('leo', [read(1, 20)], five()),
      racer('jade', [read(1, 40)], five().slice(3)),
    ])
    expect(short?.counted).toEqual(['jade', 'leo'])
  })

  test('à égalité, le winrate de toute l’équipe tranche', () => {
    const level = [read(1, 50)]
    const rows = rank({ rankBy: 'progress' }, [
      racer('leo', level, [game(DAY), game(2 * DAY, false)]),
      racer('jade', level, [game(DAY, false)]),
      racer('mira', level, [game(DAY)]),
      racer('eliott', level, [game(DAY, false)]),
    ])
    expect(rows.map((row) => [row.id, row.place])).toEqual([
      ['tilt', 1],
      ['hardstuck', 2],
      ['vide', null],
    ])
  })

  test('dit quelle équipe a gagné une place depuis la veille', () => {
    const rows = rank({ rankBy: 'progress' }, [
      racer('leo', [read(1, 0), read(now - HOUR, 60)]),
      racer('mira', [read(1, 0), read(DAY, 40)]),
    ])
    expect(rows.map((row) => [row.id, row.move])).toEqual([
      ['hardstuck', 1],
      ['tilt', -1],
      ['vide', 0],
    ])
  })
})

test('les LP d’une partie ne sont connus que si elle est seule entre deux lectures', () => {
  const alone = game(HOUR)
  const twins = [game(3 * HOUR), game(4 * HOUR)]
  const readings = [read(1, 0), read(2 * HOUR, 21), read(5 * HOUR, 50)]
  const found = gains(readings, [alone, ...twins])
  expect(found.get(alone.matchId)).toBe(21)
  expect(found.size).toBe(1)
})

describe('TFT', () => {
  const tft = (endedAt: number, placement: number, set = 19) =>
    game(endedAt, placement <= 4, { placement, set })

  test('à égalité, la plus petite place moyenne passe devant', () => {
    const readings = [read(0, 10), read(3 * HOUR, 15)]
    const rows = standings(
      rules({ game: 'tft' }),
      [
        racer('noe', readings, [tft(HOUR, 4), tft(2 * HOUR, 4)]),
        racer('sacha', readings, [tft(HOUR, 1), tft(2 * HOUR, 5)]),
        racer('tom', readings),
      ],
      DAY,
    )
    expect(rows.map(({ id, place, average }) => [id, place, average])).toEqual([
      ['sacha', 1, 3],
      ['noe', 2, 4],
      ['tom', 3, null],
    ])
  })

  test('un nouveau set ne fait perdre de LP à personne', () => {
    const readings = [read(0, 10), read(2 * HOUR, 40), read(4 * HOUR, 5)]
    const games = [tft(HOUR, 1), tft(3 * HOUR, 1, 20)]
    const [first, second] = games
    const found = gains(readings, games)
    expect(found.get(first?.matchId ?? '')).toBe(30)
    expect(found.has(second?.matchId ?? '')).toBe(false)
  })
})

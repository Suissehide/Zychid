import {
  applyGame,
  type Game,
  type RunEvent,
  type RunState,
  startRun,
} from '../../main/domain/nuzlol/engine'

const first = () => 0
const last = () => 0.999
const game = (g: Partial<Game>): Game => ({
  championId: 1,
  win: true,
  remake: false,
  kills: [],
  assists: [],
  ...g,
})
const member = (championId: number, over = {}) => ({
  championId,
  loyalty: 10,
  energy: 5,
  rest: 0,
  ...over,
})
const run = (...team: RunState['team']): RunState => ({
  team,
  fallen: [],
  games: 0,
  wins: 0,
  captures: 0,
})
const find = (state: RunState, id: number) =>
  state.team.find((m) => m.championId === id)

describe('départ', () => {
  test('tire 5 champions différents', () => {
    const { team } = startRun([1, 2, 3, 4, 5, 6, 7], Math.random)
    expect(new Set(team.map((m) => m.championId)).size).toBe(5)
    expect(team.every((m) => m.loyalty === 10 && m.energy === 5)).toBe(true)
  })

  test('refuse moins de 5 champions distincts', () => {
    expect(() => startRun([1, 2, 3, 4, 4], first)).toThrow()
  })
})

describe('victoire', () => {
  test('capture parmi les kills, jamais parmi les assistances', () => {
    const { state, events } = applyGame(
      run(member(1), member(2)),
      game({ kills: [8, 9], assists: [7] }),
      'kills',
      last,
    )
    expect(events).toEqual([{ type: 'captured', championId: 9 }])
    expect(find(state, 9)).toEqual(member(9))
    expect(state).toMatchObject({ games: 1, wins: 1, captures: 1 })
  })

  test('capture parmi les assistances selon l’option', () => {
    const { events } = applyGame(
      run(member(1), member(2)),
      game({ kills: [8], assists: [7] }),
      'assists',
      first,
    )
    expect(events).toEqual([{ type: 'captured', championId: 7 }])
  })

  test('exclut vivants, morts et partis', () => {
    const state = run(member(1), member(2))
    state.fallen = [
      { championId: 3, cause: 'died', game: 1 },
      { championId: 4, cause: 'left', game: 2 },
    ]
    const result = applyGame(state, game({ kills: [2, 3, 4] }), 'kills', first)
    expect(result.events).toEqual([])
    expect(result.state).toMatchObject({ wins: 1, captures: 0 })
  })

  test('un champion tué plusieurs fois ne pèse pas plus au tirage', () => {
    const { events } = applyGame(
      run(member(1), member(2)),
      game({ kills: [8, 8, 8, 9] }),
      'kills',
      () => 0.5,
    )
    expect(events).toEqual([{ type: 'captured', championId: 9 }])
  })
})

describe('défaite, remake et fin', () => {
  test('le champion joué meurt', () => {
    const { state, events } = applyGame(
      run(member(1), member(2)),
      game({ win: false, kills: [9] }),
      'kills',
      first,
    )
    expect(events).toEqual([{ type: 'died', championId: 1 }])
    expect(state.fallen).toEqual([{ championId: 1, cause: 'died', game: 1 }])
  })

  test('le dernier mort termine le run, qui ne bouge plus', () => {
    const over = applyGame(run(member(1)), game({ win: false }), 'kills', first)
    expect(over.events.at(-1)).toEqual({ type: 'over' })
    const after = applyGame(over.state, game({ kills: [9] }), 'kills', first)
    expect(after).toEqual({ state: over.state, events: [] })
  })

  test('un remake ne change rien', () => {
    const state = run(member(1), member(2))
    expect(
      applyGame(state, game({ remake: true, win: false }), 'kills', first),
    ).toEqual({ state, events: [] })
  })
})

describe('loyauté', () => {
  test('-1 pour les autres, retour à 10 pour le champion joué', () => {
    const { state } = applyGame(
      run(member(1, { loyalty: 3 }), member(2)),
      game({}),
      'kills',
      first,
    )
    expect(find(state, 1)?.loyalty).toBe(10)
    expect(find(state, 2)?.loyalty).toBe(9)
  })

  test('à 0, le champion part et ne peut plus être capturé', () => {
    const { state, events } = applyGame(
      run(member(1), member(2, { loyalty: 1 })),
      game({ kills: [2] }),
      'kills',
      first,
    )
    expect(events).toEqual([{ type: 'left', championId: 2 }])
    expect(state.fallen).toEqual([{ championId: 2, cause: 'left', game: 1 }])
  })

  test('une défaite et un départ simultanés peuvent finir le run', () => {
    const { events } = applyGame(
      run(member(1), member(2, { loyalty: 1 })),
      game({ win: false }),
      'kills',
      first,
    )
    expect(events.map((e) => e.type)).toEqual(['left', 'died', 'over'])
  })
})

describe('énergie', () => {
  test('5 parties d’affilée verrouillent pour 2 parties', () => {
    let state = run(member(1), member(2), member(3))
    let events: RunEvent[] = []
    for (let i = 0; i < 5; i++) {
      ;({ state, events } = applyGame(state, game({}), 'kills', first))
    }
    expect(events).toEqual([{ type: 'locked', championId: 1 }])
    expect(find(state, 1)).toMatchObject({ energy: 0, rest: 2 })

    ;({ state } = applyGame(state, game({ championId: 2 }), 'kills', first))
    expect(find(state, 1)).toMatchObject({ energy: 0, rest: 1 })
    ;({ state } = applyGame(state, game({ championId: 3 }), 'kills', first))
    expect(find(state, 1)).toMatchObject({ energy: 5, rest: 0 })
  })

  test('revient à 5 dès qu’un autre champion est joué', () => {
    const { state } = applyGame(
      run(member(1), member(2, { energy: 2 })),
      game({}),
      'kills',
      first,
    )
    expect(find(state, 1)?.energy).toBe(4)
    expect(find(state, 2)?.energy).toBe(5)
  })

  test('le dernier vivant ne perd pas d’énergie', () => {
    const { state, events } = applyGame(
      run(member(1, { energy: 1 })),
      game({}),
      'kills',
      first,
    )
    expect(events).toEqual([])
    expect(find(state, 1)?.energy).toBe(1)
  })

  test('le verrou du dernier vivant est levé', () => {
    const { state } = applyGame(
      run(member(1, { energy: 0, rest: 2 }), member(2)),
      game({ championId: 2, win: false }),
      'kills',
      first,
    )
    expect(state.team).toEqual([member(1, { loyalty: 9 })])
  })
})

describe('champion hors équipe ou verrouillé', () => {
  test('une défaite tue un vivant au hasard', () => {
    const { events } = applyGame(
      run(member(1), member(2)),
      game({ championId: 99, win: false }),
      'kills',
      last,
    )
    expect(events).toEqual([{ type: 'died', championId: 2 }])
  })

  test('une victoire ne rapporte rien, mais la loyauté baisse', () => {
    const { state, events } = applyGame(
      run(member(1), member(2)),
      game({ championId: 99, kills: [8] }),
      'kills',
      first,
    )
    expect(events).toEqual([])
    expect(state).toMatchObject({ games: 1, wins: 0, captures: 0 })
    expect(state.team.map((m) => m.loyalty)).toEqual([9, 9])
  })

  test('un champion verrouillé joué quand même garde ses jauges', () => {
    const locked = member(1, { loyalty: 6, energy: 0, rest: 2 })
    const { state } = applyGame(
      run(locked, member(2)),
      game({ kills: [8] }),
      'kills',
      first,
    )
    expect(find(state, 1)).toEqual(locked)
    expect(state.captures).toBe(0)
  })
})

test('l’état reçu n’est jamais modifié', () => {
  const state = run(member(1), member(2, { loyalty: 1 }))
  const before = structuredClone(state)
  applyGame(state, game({ win: false }), 'kills', first)
  expect(state).toEqual(before)
})

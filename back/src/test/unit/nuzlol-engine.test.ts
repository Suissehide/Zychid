import {
  applyGame,
  applyMove,
  current,
  DEFAULTS,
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
  startedAt: 1000,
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
  storage: [],
  fallen: [],
  games: 0,
  wins: 0,
  captures: 0,
  roulette: true,
  pending: [],
  moves: [],
})
const ids = (members: RunState['team']) => members.map((m) => m.championId)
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

describe('roulette', () => {
  test('une victoire met en attente un champion tué, sans le donner tout de suite', () => {
    const { state, events, roulette } = applyGame(
      run(member(1), member(2)),
      game({ kills: [8, 9, 9], assists: [7, 8, 9] }),
      'kills',
      last,
    )
    expect(roulette).toEqual({
      candidates: [
        { championId: 8, kills: 1 },
        { championId: 9, kills: 2 },
      ],
      winner: 9,
    })
    expect(events).toEqual([])
    expect(ids(state.team)).toEqual([1, 2])
    expect(state).toMatchObject({ wins: 1, captures: 0, pending: [9] })
  })

  test('compte aussi les assistances selon l’option', () => {
    const { roulette } = applyGame(
      run(member(1)),
      game({ kills: [8], assists: [8, 7] }),
      'assists',
      last,
    )
    expect(roulette?.candidates).toEqual([
      { championId: 8, kills: 1 },
      { championId: 7, kills: 0 },
    ])
  })

  test('ne tourne que si elle est en jeu', () => {
    const { state, roulette } = applyGame(
      { ...run(member(1)), roulette: false },
      game({ kills: [8] }),
      'kills',
      first,
    )
    expect(roulette).toBeNull()
    expect(state).toMatchObject({ wins: 1, pending: [] })
  })

  test('exclut vivants, stockés, morts et déjà gagnés', () => {
    const state = {
      ...run(member(1), member(2)),
      storage: [member(3)],
      fallen: [{ championId: 4, cause: 'died' as const, game: 1 }],
      pending: [5],
    }
    const kills = [2, 3, 4, 5]
    const { roulette } = applyGame(state, game({ kills }), 'kills', first)
    expect(roulette).toEqual({ candidates: [], winner: null })
  })

  test('une défaite la fait perdre', () => {
    const { roulette } = applyGame(
      run(member(1), member(2)),
      game({ win: false, kills: [8] }),
      'kills',
      first,
    )
    expect(roulette).toEqual({ candidates: [], winner: null })
  })

  test('est tirée d’avance pour la partie suivante, une fois sur trois', () => {
    const next = (value: number) =>
      applyGame(run(member(1)), game({}), 'kills', () => value).state.roulette
    expect(next(0.33)).toBe(true)
    expect(next(0.34)).toBe(false)
  })

  test('sauve un run quand tout le monde est mort', () => {
    const { state, events } = applyGame(
      { ...run(member(1)), pending: [8] },
      game({ win: false }),
      'kills',
      first,
    )
    expect(events.map((e) => e.type)).toEqual(['died'])
    expect(state).toMatchObject({ team: [member(8)], pending: [], captures: 1 })
  })
})

describe('stockage', () => {
  const full = () => ({
    ...run(...[1, 2, 3, 4, 5].map((id) => member(id))),
    storage: [member(6, { loyalty: 4 })],
  })
  const swap = (state: RunState, a: number, b: number | null) =>
    applyMove(state, { type: 'swap', a, b, at: 0 })

  test('un champion gagné entre dans l’équipe, ou au stockage si elle est pleine', () => {
    const claim = { type: 'claim', championId: 8, at: 0 } as const
    const free = applyMove({ ...run(member(1)), pending: [8] }, claim)
    expect(ids(free?.team ?? [])).toEqual([1, 8])
    const stored = applyMove({ ...full(), pending: [8] }, claim)
    expect(ids(stored?.storage ?? [])).toEqual([6, 8])
    expect(stored).toMatchObject({ captures: 1, pending: [] })
    expect(applyMove(full(), claim)).toBeNull()
  })

  test('échange deux champions, jauges comprises', () => {
    const state = swap(full(), 6, 2)
    expect(ids(state?.team ?? [])).toEqual([1, 6, 3, 4, 5])
    expect(state?.team[1]?.loyalty).toBe(4)
    expect(ids(state?.storage ?? [])).toEqual([2])
  })

  test('occupe un slot libre, ou range un champion', () => {
    const stored = swap(full(), 1, null)
    expect(ids(stored?.team ?? [])).toEqual([2, 3, 4, 5])
    expect(ids(stored?.storage ?? [])).toEqual([6, 1])
    expect(ids(swap(stored as RunState, 6, null)?.team ?? [])).toEqual([
      2, 3, 4, 5, 6,
    ])
  })

  test('refuse une équipe trop pleine, vide, ou un champion absent', () => {
    expect(swap(full(), 6, null)).toBeNull()
    expect(swap({ ...run(member(1)), storage: [] }, 1, null)).toBeNull()
    expect(swap(full(), 6, 99)).toBeNull()
  })

  test('les jauges y sont en pause', () => {
    const { state } = applyGame(full(), game({}), 'kills', first)
    expect(state.storage).toEqual([member(6, { loyalty: 4 })])
  })

  test('la mort au hasard peut y frapper', () => {
    const { events } = applyGame(
      full(),
      game({ championId: 99, win: false }),
      'kills',
      last,
    )
    expect(events).toEqual([{ type: 'died', championId: 6 }])
  })

  test('remplit une équipe vide tant qu’il reste quelqu’un', () => {
    const { state, events } = applyGame(
      { ...run(member(1)), storage: [member(6), member(7)] },
      game({ win: false }),
      'kills',
      first,
    )
    expect(events).toEqual([{ type: 'died', championId: 1 }])
    expect(ids(state.team)).toEqual([6])
    expect(ids(state.storage)).toEqual([7])
  })

  test('un échange fait pendant la partie ne compte qu’après elle', () => {
    const state: RunState = {
      ...full(),
      moves: [{ type: 'swap', a: 6, b: 1, at: 1500 }],
    }
    expect(ids(current(state).team)).toEqual([6, 2, 3, 4, 5])
    const lost = applyGame(state, game({ win: false }), 'kills', first)
    expect(lost.events).toEqual([{ type: 'died', championId: 1 }])
    // Le champion échangé est mort : l'échange n'a plus d'effet.
    expect(ids(current(lost.state).team)).toEqual([2, 3, 4, 5])
  })

  test('un échange fait avant la partie compte pour elle', () => {
    const state: RunState = {
      ...full(),
      moves: [{ type: 'swap', a: 6, b: 1, at: 500 }],
    }
    const { events, state: after } = applyGame(
      state,
      game({ championId: 6, win: false }),
      'kills',
      first,
    )
    expect(events).toEqual([{ type: 'died', championId: 6 }])
    expect(after.moves).toEqual([])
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
    expect(after).toEqual({ state: over.state, events: [], roulette: null })
  })

  test('un remake ne change rien', () => {
    const state = run(member(1), member(2))
    expect(
      applyGame(state, game({ remake: true, win: false }), 'kills', first),
    ).toEqual({ state, events: [], roulette: null })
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

describe('réglages', () => {
  const settings = { ...DEFAULTS, starters: 7, loyalty: 6, energy: 3 }

  test('fixent la taille du départ et le maximum des jauges', () => {
    const state = startRun([1, 2, 3, 4, 5, 6, 7, 8], Math.random, settings)
    expect(state.team).toHaveLength(5)
    expect(state.storage).toHaveLength(2)
    const id = state.team[0]?.championId ?? 0
    const { state: next } = applyGame(
      state,
      game({ championId: id }),
      'kills',
      first,
    )
    expect(find(next, id)).toMatchObject({ loyalty: 6, energy: 2 })
    expect(next.team[1]).toMatchObject({ loyalty: 5, energy: 3 })
  })

  test('hardcore : deux vivants perdus hors équipe, et un stockage qui n’abrite plus', () => {
    const state = {
      ...run(member(1), member(2)),
      settings: { ...DEFAULTS, isHardcore: true },
      storage: [member(3, { loyalty: 1 }), member(4)],
    }
    const { state: next } = applyGame(
      state,
      game({ championId: 99, win: false }),
      'kills',
      first,
    )
    expect(next.fallen.map(({ championId, cause }) => [championId, cause]))
      // Le 3 part, faute de loyauté ; deux autres meurent.
      .toEqual([
        [3, 'left'],
        [1, 'died'],
        [2, 'died'],
      ])
    expect(next.team).toMatchObject([{ championId: 4, loyalty: 9 }])
  })
})

describe('Soul Link', () => {
  const lose = (championId: number, at: number) => ({
    type: 'lose' as const,
    championId,
    at,
  })

  test('le champion lié tombe tout de suite', () => {
    const state = { ...run(member(1), member(2)), moves: [lose(2, 500)] }
    expect(current(state)).toMatchObject({
      team: [{ championId: 1 }],
      fallen: [{ championId: 2, cause: 'linked', game: 0 }],
    })
  })

  test('mais finit la partie qu’il jouait déjà', () => {
    const state = {
      ...run(member(1), member(2)),
      moves: [lose(1, 2000)],
      roulette: false,
    }
    const { state: next } = applyGame(state, game({}), 'kills', last)
    expect(next.wins).toBe(1)
    expect(ids(next.team)).toEqual([1, 2])
    expect(ids(current(next).team)).toEqual([2])
  })
})

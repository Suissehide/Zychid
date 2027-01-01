import type { RunState } from '../../main/domain/nuzlol/engine'
import { type PlayedRun, summarize } from '../../main/domain/nuzlol/summary'

const state = (over: Partial<RunState> = {}): RunState => ({
  team: [],
  storage: [],
  fallen: [],
  games: 0,
  wins: 0,
  captures: 0,
  roulette: false,
  pending: [],
  moves: [],
  ...over,
})

const game = (
  matchId: string,
  number: number,
  over: Partial<PlayedRun['games'][0]> = {},
) => ({
  matchId,
  number,
  championId: 1,
  win: true,
  remake: false,
  kills: 2,
  deaths: 1,
  assists: 4,
  cs: 60,
  duration: 600,
  roulette: null,
  ...over,
})

const run = (id: string, over: Partial<PlayedRun> = {}): PlayedRun => ({
  id,
  name: id,
  endedAt: null,
  starters: [1, 2],
  state: state(),
  games: [],
  ...over,
})

const roulette = (winner: number) => ({ candidates: [], winner })

describe('bilan du joueur', () => {
  it('reste vide sans partie', () => {
    const { games, champions, records } = summarize([run('a')])
    expect(games).toBe(0)
    expect(champions).toEqual([])
    expect(Object.values(records).every((one) => one === null)).toBe(true)
  })

  it('compte une seule fois une partie commune à deux runs, sans les remakes', () => {
    const games = [
      game('M1', 1),
      game('M2', 2, { win: false, deaths: 3 }),
      game('M3', 0, { remake: true }),
    ]
    const summary = summarize([
      run('a', {
        games,
        state: state({ fallen: [{ championId: 1, cause: 'died', game: 2 }] }),
      }),
      run('b', {
        games,
        state: state({ fallen: [{ championId: 1, cause: 'died', game: 2 }] }),
      }),
    ])
    expect(summary).toMatchObject({ games: 2, wins: 1, minutes: 20, died: 2 })
    expect(summary.champions).toEqual([
      expect.objectContaining({
        championId: 1,
        games: 2,
        winrate: 0.5,
        kda: 3,
        cs: 6,
        minutes: 10,
        lost: 2,
      }),
    ])
  })

  it('laisse le record au premier run qui l’a atteint', () => {
    const { records } = summarize([
      run('a', { state: state({ wins: 3, games: 5 }), endedAt: new Date() }),
      run('b', { state: state({ wins: 3, games: 6 }) }),
    ])
    expect(records.wins).toEqual({
      value: 3,
      run: { id: 'a', name: 'a', isOver: true },
    })
    expect(records.games).toMatchObject({ value: 6, run: { isOver: false } })
  })

  it('trouve la meilleure série et la partie la plus meurtrière', () => {
    const { records } = summarize([
      run('a', {
        games: [
          game('M1', 1),
          game('M2', 2, { win: false }),
          game('M3', 3, { championId: 2, kills: 12 }),
          game('M4', 4),
        ],
      }),
    ])
    expect(records.streak?.value).toBe(2)
    expect(records.kills).toMatchObject({ value: 12, championId: 2 })
  })

  it('mesure la survie, du départ ou de la capture jusqu’à la perte', () => {
    const { records } = summarize([
      run('a', {
        games: [game('M1', 1, { roulette: roulette(7) })],
        state: state({
          games: 9,
          fallen: [
            { championId: 1, cause: 'died', game: 4 },
            { championId: 2, cause: 'left', game: 6 },
          ],
        }),
      }),
    ])
    expect(records.survival).toMatchObject({ value: 8, championId: 7 })
  })

  it('ne trahit pas une roulette pas encore lancée', () => {
    const { records } = summarize([
      run('a', {
        games: [game('M1', 1, { roulette: roulette(7) })],
        state: state({
          games: 9,
          pending: [7],
          fallen: [
            { championId: 1, cause: 'died', game: 4 },
            { championId: 2, cause: 'left', game: 6 },
          ],
        }),
      }),
    ])
    expect(records.survival).toMatchObject({ value: 5, championId: 2 })
  })
})

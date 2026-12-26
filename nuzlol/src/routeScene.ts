export interface RouteScene {
  /** Avance jusqu'à une étape. */
  go: (index: number) => void
  /** Y va d'un coup. */
  jump: (index: number) => void
  /** Lève le brouillard jusqu'à une étape. */
  fog: (index: number, isInstant?: boolean) => void
  destroy: () => void
}

export interface RouteOptions {
  games: {
    win: boolean
    champion: string
    image?: string
    score: string
    event?: { type: 'captured' | 'died' | 'left' | string; champion: string }
  }[]
  last: number
  start: number
  toPlay: string
  isWide: boolean
  onStep: (index: number) => void
  onGrab: () => void
}

export const mountRoute = (
  _canvas: HTMLCanvasElement,
  _options: RouteOptions,
): Promise<RouteScene> =>
  // Le script du décor vient des maquettes, il reste à brancher ici.
  Promise.reject(new Error('décor absent'))

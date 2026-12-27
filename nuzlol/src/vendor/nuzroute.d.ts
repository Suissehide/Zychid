export interface RouteScene {
  /** Avance jusqu'à une étape. */
  go: (index: number) => void
  /** Y va d'un coup. */
  jump: (index: number) => void
  /** Lève le brouillard jusqu'à une étape. */
  fog: (index: number, isInstant?: boolean) => void
  destroy: () => void
}

declare const NuzRoute: {
  /** Calcule les formes, sans bloquer la page. À attendre avant `mount` ; ne coûte qu'une fois. */
  prepare: () => Promise<void>
  mount: (
    canvas: HTMLCanvasElement,
    options: {
      /** Victoire ou défaite, champion, score. */
      games: { r: 'v' | 'd'; c: string; k: string }[]
      /** Image de chaque champion, avec le centre et la largeur du visage. */
      img: Record<string, { src: string; x: number; y: number; c: number }>
      next: string
      start: number
      onstep: (index: number) => void
      ongrab: () => void
      /** La première image est dessinée. */
      onready?: () => void
      shift?: number
      lift?: number
      yaw?: number
      fov?: number
      dist?: number
      ahead?: number
      sm?: number
      dens?: number
    },
  ) => RouteScene
}
export default NuzRoute

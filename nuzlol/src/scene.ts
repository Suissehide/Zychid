/** Le décor 3D du Parcours, prêt à être posé. Appelé d'avance, il est déjà là à l'ouverture. */
export const loadScene = async () => {
  const { default: NuzRoute } = await import('./vendor/nuzroute.js')
  await NuzRoute.prepare()
  return NuzRoute
}

import { defineConfig, devices } from '@playwright/test'

const API = 'http://127.0.0.1:3031'
const SITES = { nuzlol: 4490, elorace: 4491 }
const DATABASE =
  process.env.E2E_DATABASE_URL ??
  'postgresql://zychid:zychid@127.0.0.1:5471/zychid_e2e_test'

const urlOf = (port: number) => `http://localhost:${port}`
const sites = Object.entries(SITES)
const pages = [['accueil', 4489] as const, ...sites]

export default defineConfig({
  testDir: 'tests',
  outputDir: 'results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list'], ['html', { outputFolder: 'report', open: 'never' }]],
  // Sans carte graphique, le décor 3D de Nuzlol fige la machine plusieurs secondes.
  timeout: 120_000,
  expect: { timeout: 20_000 },
  use: {
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    // La page dit elle-même ses animations ; on les coupe pour aller vite.
    contextOptions: { reducedMotion: 'reduce' },
    permissions: ['clipboard-read', 'clipboard-write'],
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: pages.flatMap(([site, port]) =>
    (['Desktop Chrome', 'Pixel 7'] as const).map((device) => ({
      name: device === 'Pixel 7' ? `${site}-mobile` : site,
      testMatch: [
        ...(site in SITES ? ['communs/*.spec.ts'] : []),
        `${site}/*.spec.ts`,
      ],
      use: { ...devices[device], baseURL: urlOf(port) },
    })),
  ),
  webServer: [
    {
      command: 'node_modules/.bin/tsx src/test/browser/server.ts',
      cwd: '../back',
      url: `${API}/health`,
      // Jamais ceux de back/.env : ni la vraie base, ni la clé Riot.
      env: {
        DATABASE_URL: DATABASE,
        HOST: '127.0.0.1',
        PORT: '3031',
        SITE_ORIGINS: sites.map(([, port]) => urlOf(port)).join(),
      },
    },
    ...pages.map(([site, port]) => ({
      // Le site construit, comme en ligne.
      command: `npm run build && npx vite preview --port ${port} --strictPort`,
      cwd: `../${site}`,
      url: urlOf(port),
      env: { API_URL: API },
      timeout: 120_000,
    })),
  ],
})

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createRootRoute,
  createRoute,
  createRouter,
  Navigate,
  RouterProvider,
} from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './style.css'
import { queries } from '@zychid/ui/site/api'
import { LanguageProvider } from '@zychid/ui/site/language'
import { NoticesPage } from '@zychid/ui/site/text-page'

import { HomePage } from './home'
import { Shell } from './shell'
import { TEXTS } from './texts'

const rootRoute = createRootRoute({ component: Shell })
const home = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
})
const notices = createRoute({
  getParentRoute: () => rootRoute,
  path: '/mentions',
  component: NoticesPage,
})
// Pas déclaré à TypeScript : les composants communs citent des pages que l'accueil n'a pas.
const router = createRouter({
  routeTree: rootRoute.addChildren([home, notices]),
  defaultNotFoundComponent: () => <Navigate replace to="/" />,
  scrollRestoration: true,
})

// L'accueil n'a ni compte ni API : on répond « personne » une fois pour toutes.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
    },
  },
})
queryClient.setQueryData(queries.me.queryKey, null)

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider texts={TEXTS}>
          <RouterProvider router={router} />
        </LanguageProvider>
      </QueryClientProvider>
    </StrictMode>,
  )
}

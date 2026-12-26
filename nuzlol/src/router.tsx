import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router'

import { queries, queryClient } from './api'
import { AccountPage } from './pages/account'
import { CreatePage } from './pages/create'
import { GroupPage } from './pages/group'
import { GroupsPage } from './pages/groups'
import { HomePage } from './pages/home'
import { InvitePage } from './pages/invite'
import { LinkPage } from './pages/link'
import { LoginPage } from './pages/login'
import { Loading, Missing, Problem } from './pages/problems'
import { RoulettePage } from './pages/roulette'
import { RulesPage } from './pages/rules'
import { RunPage, type RunTab } from './pages/run'
import { RunsPage } from './pages/runs'
import { PrivacyPage, TermsPage } from './pages/texts'
import { Shell } from './shell'

const root = createRootRoute({
  component: Shell,
  // Tout écran connaît déjà le joueur : rien ne clignote au chargement.
  loader: () => queryClient.ensureQueryData(queries.me).catch(() => null),
})
const members = createRoute({
  getParentRoute: () => root,
  id: 'membres',
  beforeLoad: async ({ location }) => {
    if (!(await queryClient.ensureQueryData(queries.me))) {
      throw redirect({ to: '/connexion', search: { retour: location.href } })
    }
  },
})

const text = (value: unknown) => (typeof value === 'string' ? value : undefined)

/** Une adresse interne, jamais un autre site. */
const internal = (value: unknown) => {
  const path = text(value)
  return path?.startsWith('/') && !/^\/[/\\]/.test(path) ? path : undefined
}
const withReturn = (search: Record<string, unknown>): { retour?: string } => ({
  retour: internal(search.retour),
})

const home = createRoute({
  getParentRoute: () => root,
  path: '/',
  component: HomePage,
})
const login = createRoute({
  getParentRoute: () => root,
  path: '/connexion',
  validateSearch: (
    search: Record<string, unknown>,
  ): { erreur?: string; invitation?: string; retour?: string } => ({
    erreur: text(search.erreur),
    invitation: text(search.invitation),
    ...withReturn(search),
  }),
  component: function Login() {
    return <LoginPage {...login.useSearch()} />
  },
})
const rules = createRoute({
  getParentRoute: () => root,
  path: '/regles',
  component: RulesPage,
})
const terms = createRoute({
  getParentRoute: () => root,
  path: '/cgu',
  component: TermsPage,
})
const privacy = createRoute({
  getParentRoute: () => root,
  path: '/confidentialite',
  component: PrivacyPage,
})
const run = createRoute({
  getParentRoute: () => root,
  path: '/runs/$runId',
  validateSearch: (
    search: Record<string, unknown>,
  ): { onglet?: RunTab; champion?: number } => ({
    onglet:
      search.onglet === 'stats' || search.onglet === 'stockage'
        ? search.onglet
        : undefined,
    champion: Number(search.champion) || undefined,
  }),
  component: function OneRun() {
    const { onglet, champion } = run.useSearch()
    return (
      <RunPage champion={champion} id={run.useParams().runId} onglet={onglet} />
    )
  },
})
const roulette = createRoute({
  getParentRoute: () => root,
  path: '/runs/$runId/roulette/$matchId',
  component: function OneRoulette() {
    return <RoulettePage {...roulette.useParams()} />
  },
})
const group = createRoute({
  getParentRoute: () => root,
  path: '/groupes/$groupId',
  component: function OneGroup() {
    return <GroupPage id={group.useParams().groupId} />
  },
})
const invite = createRoute({
  getParentRoute: () => root,
  path: '/i/$code',
  component: function OneInvite() {
    return <InvitePage code={invite.useParams().code} />
  },
})
const runs = createRoute({
  getParentRoute: () => members,
  path: '/runs',
  component: RunsPage,
})
const groups = createRoute({
  getParentRoute: () => members,
  path: '/groupes',
  component: GroupsPage,
})
const create = createRoute({
  getParentRoute: () => members,
  path: '/commencer',
  component: CreatePage,
})
const account = createRoute({
  getParentRoute: () => members,
  path: '/compte',
  component: AccountPage,
})
const link = createRoute({
  getParentRoute: () => members,
  path: '/lier',
  validateSearch: withReturn,
  component: function Link() {
    return <LinkPage {...link.useSearch()} />
  },
})

export const router = createRouter({
  routeTree: root.addChildren([
    home,
    login,
    rules,
    terms,
    privacy,
    run,
    roulette,
    group,
    invite,
    members.addChildren([runs, groups, create, account, link]),
  ]),
  defaultNotFoundComponent: Missing,
  defaultErrorComponent: ({ error }) => <Problem error={error} />,
  defaultPendingComponent: Loading,
  scrollRestoration: true,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

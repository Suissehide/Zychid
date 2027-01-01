import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router'
import { AccountPage } from '@zychid/ui/site/account'
import { queries as common, queryClient } from '@zychid/ui/site/api'
import { LinkPage } from '@zychid/ui/site/link'
import { LoginPage, SignUpPage } from '@zychid/ui/site/login'
import { PasswordPage } from '@zychid/ui/site/password'
import { Loading, Missing, Problem } from '@zychid/ui/site/problems'
import { loginSearch, resetSearch, withReturn } from '@zychid/ui/site/search'
import { NoticesPage } from '@zychid/ui/site/text-page'

import { queries } from './api'
import { EngagedRun } from './components/runs'
import { BeforePage } from './pages/before'
import { CreatePage } from './pages/create'
import { GroupPage } from './pages/group'
import { GroupsPage } from './pages/groups'
import { HomePage } from './pages/home'
import { InvitePage } from './pages/invite'
import { RoulettePage } from './pages/roulette'
import { RulesPage } from './pages/rules'
import { RunPage, type RunTab } from './pages/run'
import { RunsPage } from './pages/runs'
import { SummaryPage } from './pages/summary'
import { PrivacyPage, TermsPage } from './pages/texts'
import { loadScene } from './scene'
import { Shell } from './shell'

const root = createRootRoute({
  component: Shell,
  // Tout écran connaît déjà le joueur : rien ne clignote au chargement.
  loader: () => queryClient.ensureQueryData(common.me).catch(() => null),
})
const members = createRoute({
  getParentRoute: () => root,
  id: 'membres',
  beforeLoad: async ({ location }) => {
    if (!(await queryClient.ensureQueryData(common.me))) {
      throw redirect({ to: '/connexion', search: { retour: location.href } })
    }
  },
})

const home = createRoute({
  getParentRoute: () => root,
  path: '/',
  component: HomePage,
})
const login = createRoute({
  getParentRoute: () => root,
  path: '/connexion',
  validateSearch: loginSearch,
  component: function Login() {
    return <LoginPage {...login.useSearch()} />
  },
})
const rules = createRoute({
  getParentRoute: () => root,
  path: '/regles',
  component: RulesPage,
})
const signUp = createRoute({
  getParentRoute: () => root,
  path: '/inscription',
  validateSearch: loginSearch,
  component: function SignUp() {
    return <SignUpPage {...signUp.useSearch()} />
  },
})
const password = createRoute({
  getParentRoute: () => root,
  path: '/mot-de-passe',
  validateSearch: resetSearch,
  component: function Password() {
    return <PasswordPage {...password.useSearch()} />
  },
})
const terms = createRoute({
  getParentRoute: () => root,
  path: '/cgu',
  component: TermsPage,
})
const notices = createRoute({
  getParentRoute: () => root,
  path: '/mentions',
  component: NoticesPage,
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
      search.onglet === 'parcours' ||
      search.onglet === 'stats' ||
      search.onglet === 'stockage'
        ? search.onglet
        : undefined,
    champion: Number(search.champion) || undefined,
  }),
  // Tout part en même temps, sans attendre : la page s'affiche au fil des réponses.
  beforeLoad: ({ params, search }) => {
    queryClient.prefetchQuery(queries.run(params.runId))
    queryClient.prefetchQuery(common.champions)
    if (search.onglet === 'parcours') {
      loadScene().catch(() => undefined)
    }
  },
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
const before = createRoute({
  getParentRoute: () => members,
  path: '/avant',
  validateSearch: (search: Record<string, unknown>): { run?: string } => ({
    run: typeof search.run === 'string' ? search.run : undefined,
  }),
  component: function Before() {
    return <BeforePage first={before.useSearch().run} />
  },
})
const summary = createRoute({
  getParentRoute: () => members,
  path: '/bilan',
  component: SummaryPage,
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
  component: () => (
    <AccountPage link={(account) => <EngagedRun account={account} />} />
  ),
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
    signUp,
    password,
    rules,
    terms,
    privacy,
    notices,
    run,
    roulette,
    group,
    invite,
    members.addChildren([runs, before, summary, groups, create, account, link]),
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

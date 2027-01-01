import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  redirect,
} from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { AccountPage } from '@zychid/ui/site/account'
import {
  queries as common,
  queryClient,
  type RiotAccount,
} from '@zychid/ui/site/api'
import { LinkPage } from '@zychid/ui/site/link'
import { LoginPage, SignUpPage } from '@zychid/ui/site/login'
import { isOverlay, overlaySearch } from '@zychid/ui/site/overlay-page'
import { PasswordPage } from '@zychid/ui/site/password'
import { Loading, Missing, Problem } from '@zychid/ui/site/problems'
import {
  loginSearch,
  resetSearch,
  text,
  withReturn,
} from '@zychid/ui/site/search'
import { NoticesPage } from '@zychid/ui/site/text-page'

import type { GameId } from './api'
import { InvitationSettings } from './components/invitation-settings'
import { NotificationSettings } from './components/notification-settings'
import { ChallengeOverlayPage } from './components/overlay'
import type { ProfileSearch } from './components/profile-head'
import {
  OUTCOMES,
  TwitchChannel,
  type TwitchReturn,
} from './components/twitch-channel'
import { useLanguage } from './i18n'
import { ChallengePage, type ChallengeTab } from './pages/challenge'
import { ChallengesPage, type ListTab } from './pages/challenges'
import { CreatePage } from './pages/create'
import { CreatedPage } from './pages/created'
import { EditPage } from './pages/edit'
import { HomePage } from './pages/home'
import { InvitationPage, InvitePage } from './pages/invite'
import { ManagePage } from './pages/manage'
import { ProfilePage } from './pages/profile'
import { PrivacyPage, TermsPage } from './pages/texts'
import { Shell } from './shell'

const oneOf = <T extends string>(values: readonly T[], value: unknown) =>
  values.find((one) => one === value)

const root = createRootRoute({
  component: isOverlay ? Outlet : Shell,
  // Tout écran connaît déjà le joueur : rien ne clignote au chargement.
  loader: () => queryClient.ensureQueryData(common.me).catch(() => null),
})
const overlay = createRoute({
  getParentRoute: () => root,
  path: '/incrustation/$key',
  validateSearch: overlaySearch,
  component: function Overlay() {
    const { format } = overlay.useSearch()
    return <ChallengeOverlayPage format={format} id={overlay.useParams().key} />
  },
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
const invite = createRoute({
  getParentRoute: () => root,
  path: '/i/$code',
  component: function OneInvite() {
    return <InvitePage code={invite.useParams().code} />
  },
})
const challenge = createRoute({
  getParentRoute: () => root,
  path: '/defis/$challengeId',
  validateSearch: (
    search: Record<string, unknown>,
  ): { onglet?: ChallengeTab; joueur?: string } => ({
    onglet: oneOf(['stats', 'duel'], search.onglet),
    joueur: text(search.joueur),
  }),
  component: function OneChallenge() {
    const { challengeId } = challenge.useParams()
    return (
      <ChallengePage
        key={challengeId}
        {...challenge.useSearch()}
        id={challengeId}
      />
    )
  },
})
const profile = createRoute({
  getParentRoute: () => root,
  path: '/joueurs/$playerId',
  validateSearch: (search: Record<string, unknown>): ProfileSearch => ({
    compte: text(search.compte),
    jeu: oneOf(['tft', 'valorant'], search.jeu),
    onglet: oneOf(['champions', 'parties'], search.onglet),
  }),
  component: function OneProfile() {
    const { playerId } = profile.useParams()
    return (
      <ProfilePage id={playerId} key={playerId} search={profile.useSearch()} />
    )
  },
})
const challenges = createRoute({
  getParentRoute: () => members,
  path: '/defis',
  validateSearch: (
    search: Record<string, unknown>,
  ): { onglet?: ListTab; jeu?: GameId } => ({
    onglet: oneOf(['a-venir', 'termines', 'favoris'], search.onglet),
    jeu: oneOf(['lol', 'tft'], search.jeu),
  }),
  component: function List() {
    return <ChallengesPage {...challenges.useSearch()} />
  },
})
const invitation = createRoute({
  getParentRoute: () => members,
  path: '/invitations/$challengeId',
  component: function OneInvitation() {
    return <InvitationPage id={invitation.useParams().challengeId} />
  },
})
const create = createRoute({
  getParentRoute: () => members,
  path: '/creer',
  validateSearch: (
    search: Record<string, unknown>,
  ): { reprendre?: string } => ({ reprendre: text(search.reprendre) }),
  component: function Create() {
    const { reprendre } = create.useSearch()
    return <CreatePage key={reprendre} reprendre={reprendre} />
  },
})
const created = createRoute({
  getParentRoute: () => members,
  path: '/defis/$challengeId/lien',
  component: function Created() {
    return <CreatedPage id={created.useParams().challengeId} />
  },
})
const manage = createRoute({
  getParentRoute: () => members,
  path: '/defis/$challengeId/gerer',
  component: function Manage() {
    return <ManagePage id={manage.useParams().challengeId} />
  },
})
const edit = createRoute({
  getParentRoute: () => members,
  path: '/defis/$challengeId/modifier',
  component: function Edit() {
    return <EditPage id={edit.useParams().challengeId} />
  },
})

/** Le défi qui retient un compte ; un run se voit sur Nuzlol. */
function EngagedChallenge({ account }: { account: RiotAccount }) {
  const { t } = useLanguage()
  const [first] = account.activeRuns.length > 0 ? [] : account.activeChallenges
  return (
    first && (
      <Button asChild>
        <Link params={{ challengeId: first.id }} to="/defis/$challengeId">
          {t.home.see}
        </Link>
      </Button>
    )
  )
}
const account = createRoute({
  getParentRoute: () => members,
  path: '/compte',
  validateSearch: (search: Record<string, unknown>): TwitchReturn => ({
    twitch: oneOf(OUTCOMES, search.twitch),
    chaine: text(search.chaine)?.match(/^\w{1,25}$/)?.[0],
  }),
  component: function Account() {
    return (
      <AccountPage link={(one) => <EngagedChallenge account={one} />}>
        <InvitationSettings />
        <NotificationSettings />
        <TwitchChannel {...account.useSearch()} />
      </AccountPage>
    )
  },
})
const link = createRoute({
  getParentRoute: () => members,
  path: '/lier',
  validateSearch: withReturn,
  component: function LinkAccount() {
    return <LinkPage {...link.useSearch()} />
  },
})

export const router = createRouter({
  routeTree: root.addChildren([
    home,
    overlay,
    login,
    signUp,
    password,
    terms,
    privacy,
    notices,
    invite,
    challenge,
    profile,
    members.addChildren([
      challenges,
      invitation,
      create,
      created,
      manage,
      edit,
      account,
      link,
    ]),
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

import { useMutation } from '@tanstack/react-query'
import { Link, Outlet, useLocation } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Avatar } from '@zychid/ui/data'
import { Toaster } from '@zychid/ui/feedback'
import { menuLink, navLink, SiteHeader } from '@zychid/ui/layout'
import { ChevronDown } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'

import { api, type Me, useMe } from './api'
import { useLanguage } from './i18n'
import { Logo } from './logo'

const LINKS = [
  ['/runs', 'runs'],
  ['/commencer', 'start'],
  ['/groupes', 'groups'],
  ['/regles', 'rules'],
] as const

const useSignOut = () =>
  useMutation({
    mutationFn: () => api('/auth/sign-out', 'POST'),
    // Un vrai chargement oublie tout ce que ce compte avait à l'écran.
    onSuccess: () => location.assign('/'),
  })

function LanguageButton({ className }: { className: string }) {
  const { t, locale, setLocale } = useLanguage()
  return (
    <button
      className={className}
      lang={locale === 'fr' ? 'en' : 'fr'}
      onClick={() => setLocale(locale === 'fr' ? 'en' : 'fr')}
      type="button"
    >
      {t.otherLanguage}
    </button>
  )
}

const row =
  'flex min-h-12 w-full items-center justify-between border-0 border-line border-t-2 bg-transparent px-4 text-left font-semibold text-ink text-nav no-underline outline-none data-highlighted:bg-raised'

function AccountMenu({ me }: { me: Me }) {
  const { t, locale, setLocale } = useLanguage()
  const signOut = useSignOut()
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex min-h-11 items-center gap-2.5 border-0 bg-transparent font-bold text-ink text-nav">
        <Avatar name={me.displayName} size={36} url={me.avatarUrl} />
        {me.displayName}
        <ChevronDown aria-hidden size={18} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          className="z-40 w-[260px] border-2 border-line border-t-0 bg-surface"
          sideOffset={8}
        >
          <DropdownMenu.Item asChild>
            <Link className={row} to="/compte">
              {t.nav.account}
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link className={row} to="/groupes">
              {t.groups.title}
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className={row}
            onSelect={() => setLocale(locale === 'fr' ? 'en' : 'fr')}
          >
            {t.nav.language}
            <span className="text-muted">{t.languageName}</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item className={row} onSelect={() => signOut.mutate()}>
            {t.nav.signOut}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

function MobileMenu({ me }: { me: Me | null }) {
  const { t } = useLanguage()
  const signOut = useSignOut()
  const links = LINKS.filter(([to]) => me || to === '/regles')
  return (
    <div className="flex flex-col gap-7 px-5 pt-3 pb-8">
      <nav className="flex flex-col border-line border-b-2">
        {links.map(([to, key]) => (
          <Link className={menuLink} key={to} to={to}>
            {key === 'groups' ? t.groups.title : t.nav[key]}
          </Link>
        ))}
      </nav>
      {me ? (
        <div className="bg-surface">
          <div className="flex items-center gap-3 p-4 font-bold">
            <Avatar name={me.displayName} url={me.avatarUrl} />
            {me.displayName}
          </div>
          <Link className={row} to="/compte">
            {t.nav.account}
          </Link>
          <LanguageButton className={row} />
          <button
            className={row}
            onClick={() => signOut.mutate()}
            type="button"
          >
            {t.nav.signOut}
          </button>
        </div>
      ) : (
        <>
          <Button asChild block>
            <Link to="/connexion">{t.nav.signIn}</Link>
          </Button>
          <LanguageButton className="min-h-11 self-start border-0 bg-transparent font-semibold text-muted underline" />
        </>
      )}
    </div>
  )
}

function Footer() {
  const { t } = useLanguage()
  const link =
    'inline-flex min-h-11 items-center border-0 bg-transparent p-0 font-semibold text-muted text-sm underline hover:text-ink'
  return (
    <footer className="mt-auto flex flex-col gap-2 border-line border-t-2 px-5 pt-5 pb-6 lg:flex-row lg:items-center lg:justify-between lg:gap-14 lg:px-14 lg:pt-6 lg:pb-7">
      <div className="flex max-w-[820px] flex-col gap-1">
        <span className="font-semibold text-sm">{t.footer.short}</span>
        <span className="text-muted text-xs">{t.footer.legal}</span>
      </div>
      <div className="flex shrink-0 gap-[22px]">
        <Link className={link} to="/cgu">
          {t.footer.terms}
        </Link>
        <Link className={link} to="/confidentialite">
          {t.footer.privacy}
        </Link>
        <LanguageButton className={link} />
      </div>
    </footer>
  )
}

export function Shell() {
  const { t } = useLanguage()
  const me = useMe()
  const path = useLocation({ select: (location) => location.pathname })
  const links = LINKS.filter(([to]) =>
    me ? to !== '/groupes' : to === '/regles',
  )
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader
        aside={
          me ? (
            <AccountMenu me={me} />
          ) : (
            <div className="flex items-center gap-6">
              <LanguageButton className="min-h-11 border-0 bg-transparent font-semibold text-muted text-nav underline hover:text-ink" />
              <Button asChild size="sm" variant="secondary">
                <Link to="/connexion">{t.nav.signIn}</Link>
              </Button>
            </div>
          )
        }
        labels={{ nav: t.nav.label, open: t.nav.open, close: t.nav.close }}
        logo={
          <Link
            className="inline-flex min-h-11 items-center text-ink no-underline"
            to="/"
          >
            <Logo />
          </Link>
        }
        menu={<MobileMenu me={me} />}
        mobileAside={
          !me && (
            <Link
              className="inline-flex min-h-11 items-center font-semibold text-ink text-nav underline"
              to="/connexion"
            >
              {t.nav.signIn}
            </Link>
          )
        }
        nav={links.map(([to, key]) => (
          <Link className={navLink} key={to} to={to}>
            {key === 'groups' ? t.groups.title : t.nav[key]}
          </Link>
        ))}
        path={path}
      />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
    </div>
  )
}

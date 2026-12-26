import { useMutation } from '@tanstack/react-query'
import {
  Link,
  type LinkProps,
  Outlet,
  useLocation,
} from '@tanstack/react-router'
import { ChevronDown } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import type { ReactNode } from 'react'

import { Button } from '../button'
import { Avatar } from '../data'
import { Toaster } from '../feedback'
import { menuLink, navLink, SiteHeader } from '../layout'
import { api, type Me, useMe } from './api'
import { useLanguage } from './language'

export interface SiteLink {
  to: LinkProps['to']
  hash?: string
  label: string
}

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

function AccountMenu({ me, links }: { me: Me; links: SiteLink[] }) {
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
          {links.map(({ label, ...link }) => (
            <DropdownMenu.Item asChild key={label}>
              <Link className={row} {...link}>
                {label}
              </Link>
            </DropdownMenu.Item>
          ))}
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

function MobileMenu({ me, links }: { me: Me | null; links: SiteLink[] }) {
  const { t } = useLanguage()
  const signOut = useSignOut()
  return (
    <div className="flex flex-col gap-7 px-5 pt-3 pb-8">
      <nav className="flex flex-col border-line border-b-2">
        {links.map(({ label, ...link }) => (
          <Link className={menuLink} key={label} {...link}>
            {label}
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

/** En-tête, menu et pied de page communs. */
export function SiteShell({
  logo,
  links,
  menuOnly = [],
}: {
  logo: ReactNode
  links: SiteLink[]
  /** Liens du menu du compte, absents de la barre. */
  menuOnly?: SiteLink[]
}) {
  const { t } = useLanguage()
  const me = useMe()
  const path = useLocation({ select: (location) => location.pathname })
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader
        aside={
          me ? (
            <AccountMenu links={menuOnly} me={me} />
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
            {logo}
          </Link>
        }
        menu={<MobileMenu links={[...links, ...menuOnly]} me={me} />}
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
        nav={links.map(({ label, ...link }) => (
          <Link
            activeOptions={{ includeHash: true }}
            className={navLink}
            key={label}
            {...link}
          >
            {label}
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

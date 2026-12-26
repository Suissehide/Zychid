import { useMutation } from '@tanstack/react-query'
import {
  Link,
  type LinkProps,
  Outlet,
  useLocation,
} from '@tanstack/react-router'
import { Check, ChevronDown, ChevronRight, Globe } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { type ReactNode, useRef } from 'react'

import { Button } from '../button'
import { cn } from '../cn'
import { Avatar } from '../data'
import { Toaster } from '../feedback'
import { menuLink, navLink, SiteHeader } from '../layout'
import { api, LANGUAGES, type Locale, type Me, useMe } from './api'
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

export const LanguageOptions = () =>
  Object.entries(LANGUAGES).map(([id, name]) => (
    <option className="bg-surface text-ink" key={id} lang={id} value={id}>
      {name}
    </option>
  ))

function LanguageSelect({ className }: { className?: string }) {
  const { t, locale, setLocale } = useLanguage()
  return (
    <span
      className={cn(
        'relative inline-flex items-center text-muted hover:text-ink',
        className,
      )}
    >
      <Globe aria-hidden className="pointer-events-none absolute" size={18} />
      <select
        aria-label={t.nav.language}
        className="min-h-11 cursor-pointer appearance-none border-0 bg-transparent pr-6 pl-[26px] font-semibold text-inherit"
        onChange={(event) => setLocale(event.target.value as Locale)}
        value={locale}
      >
        <LanguageOptions />
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-0"
        size={16}
      />
    </span>
  )
}

const row =
  'flex min-h-12 w-full cursor-pointer items-center justify-between border-0 border-line border-t-2 bg-transparent px-4 text-left font-semibold text-ink text-nav no-underline outline-none hover:bg-raised data-highlighted:bg-raised'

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
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger
              className={cn(row, 'data-[state=open]:bg-raised')}
            >
              {t.nav.language}
              <span className="flex items-center gap-1 text-muted">
                {LANGUAGES[locale]}
                <ChevronRight aria-hidden size={16} />
              </span>
            </DropdownMenu.SubTrigger>
            <DropdownMenu.Portal>
              <DropdownMenu.SubContent className="z-40 w-[200px] border-2 border-line border-t-0 bg-surface">
                <DropdownMenu.RadioGroup
                  onValueChange={(value) => setLocale(value as Locale)}
                  value={locale}
                >
                  {Object.entries(LANGUAGES).map(([id, name]) => (
                    <DropdownMenu.RadioItem
                      className={row}
                      key={id}
                      lang={id}
                      value={id}
                    >
                      {name}
                      <DropdownMenu.ItemIndicator>
                        <Check aria-hidden size={18} />
                      </DropdownMenu.ItemIndicator>
                    </DropdownMenu.RadioItem>
                  ))}
                </DropdownMenu.RadioGroup>
              </DropdownMenu.SubContent>
            </DropdownMenu.Portal>
          </DropdownMenu.Sub>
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
          <Link
            activeOptions={{ exact: link.to === '/', includeHash: true }}
            className={menuLink}
            key={label}
            {...link}
          >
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
          <div className="border-line border-t-2 px-4">
            <LanguageSelect />
          </div>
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
          <LanguageSelect className="self-start" />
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
        <LanguageSelect className="text-sm" />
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
  // L'accueil : le tableau de bord une fois connecté, sinon la présentation du site.
  const all: SiteLink[] = [{ to: '/', label: t.nav.home }, ...links]
  const path = useLocation({ select: (location) => location.pathname })
  const main = useRef<HTMLElement>(null)
  return (
    <div className="relative flex min-h-dvh flex-col">
      <button
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-5 focus:z-50 focus:bg-primary focus:px-4 focus:py-3 focus:font-bold focus:text-ground"
        onClick={() => main.current?.focus()}
        type="button"
      >
        {t.skip}
      </button>
      <SiteHeader
        aside={
          me ? (
            <AccountMenu links={menuOnly} me={me} />
          ) : (
            <div className="flex items-center gap-6">
              <LanguageSelect className="text-nav" />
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
        menu={<MobileMenu links={[...all, ...menuOnly]} me={me} />}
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
        nav={all.map(({ label, ...link }) => (
          <Link
            activeOptions={{ exact: link.to === '/', includeHash: true }}
            className={navLink}
            key={label}
            {...link}
          >
            {label}
          </Link>
        ))}
        path={path}
      />
      <main
        className="flex flex-1 flex-col outline-none"
        ref={main}
        tabIndex={-1}
      >
        <Outlet />
      </main>
      <Footer />
      <Toaster />
    </div>
  )
}

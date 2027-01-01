import { useMutation } from '@tanstack/react-query'
import {
  Link,
  type LinkProps,
  Outlet,
  useLocation,
} from '@tanstack/react-router'
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Globe,
} from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { type ComponentProps, useRef } from 'react'

import { Button } from '../button'
import { cn } from '../cn'
import { Avatar, Badge } from '../data'
import { Toaster } from '../feedback'
import { menuLink, navLink, SiteHeader } from '../layout'
import { EloraceLogo, NuzlolLogo } from '../logos'
import { api, LANGUAGES, type Locale, type Me, useMe } from './api'
import { useLanguage } from './language'

export interface SiteLink {
  to: LinkProps['to']
  params?: LinkProps['params']
  hash?: string
  label: string
  /** Ce qui attend le joueur derrière ce lien. */
  badge?: ComponentProps<typeof Badge>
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

export function LanguageSelect() {
  const { t, locale, setLocale } = useLanguage()
  return (
    <span className="relative inline-flex items-center bg-raised text-sm hover:bg-line lg:order-3">
      <Globe
        aria-hidden
        className="pointer-events-none absolute left-3"
        size={18}
      />
      <select
        aria-label={t.nav.language}
        className="min-h-11 cursor-pointer appearance-none border-0 bg-transparent pr-9 pl-[38px] font-semibold text-ink"
        onChange={(event) => setLocale(event.target.value as Locale)}
        value={locale}
      >
        <LanguageOptions />
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-3"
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
      <DropdownMenu.Trigger className="group flex min-h-11 items-center gap-2.5 border-0 bg-transparent font-bold text-ink text-nav">
        <Avatar name={me.displayName} size={36} url={me.avatarUrl} />
        {me.displayName}
        <ChevronDown
          aria-hidden
          className="transition-transform group-data-[state=open]:rotate-180"
          size={18}
        />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          className="unroll z-40 w-[260px] border-2 border-line border-t-0 bg-surface"
          sideOffset={8}
        >
          <DropdownMenu.Item asChild>
            <Link className={row} to="/compte">
              {t.nav.account}
            </Link>
          </DropdownMenu.Item>
          {links.map(({ label, badge: _, ...link }) => (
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
              <DropdownMenu.SubContent className="unroll z-40 w-[200px] border-2 border-line border-t-0 bg-surface">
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
        {links.map(({ label, badge, ...link }) => (
          <Link
            activeOptions={{ exact: link.to === '/', includeHash: true }}
            className={menuLink}
            key={label}
            {...link}
          >
            {label}
            {badge && <Badge {...badge} />}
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
          <div className="border-line border-t-2 px-4 py-2">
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
          <div>
            <LanguageSelect />
          </div>
        </>
      )}
    </div>
  )
}

const SITES = { nuzlol: NuzlolLogo, elorace: EloraceLogo }
type Site = keyof typeof SITES

function Footer({ site }: { site: Site }) {
  const { t } = useLanguage()
  const other = site === 'nuzlol' ? 'elorace' : 'nuzlol'
  const Logo = SITES[site]
  const OtherLogo = SITES[other]
  const link =
    'inline-flex min-h-11 items-center font-semibold text-ink text-sm no-underline hover:text-primary'
  return (
    <footer className="mt-auto grid grid-cols-[1fr_auto] items-center gap-y-2.5 bg-surface px-5 pt-5 pb-6 lg:grid-cols-[auto_1fr_auto_auto] lg:gap-y-[18px] lg:px-14 lg:py-[26px]">
      <Logo className="text-[33px] lg:text-[39px]" />
      <LanguageSelect />
      <div className="col-span-2 flex flex-wrap gap-x-5 lg:order-2 lg:col-span-1 lg:mr-8 lg:gap-x-7">
        <Link className={link} to="/cgu">
          {t.footer.terms}
        </Link>
        <Link className={link} to="/confidentialite">
          {t.footer.privacy}
        </Link>
        <Link className={link} to="/mentions">
          {t.footer.notices}
        </Link>
      </div>
      <div className="col-span-2 border-line border-t-2 pt-2 lg:order-1 lg:col-span-1 lg:ml-7 lg:border-t-0 lg:border-l-2 lg:pt-0 lg:pl-7">
        {/* ponytail: les deux sites partagent leur domaine, seul le premier mot change. */}
        <a
          className="inline-flex min-h-11 items-center gap-2.5 text-ink no-underline hover:text-primary"
          href={`${location.protocol}//${location.host.replace(site, other)}`}
        >
          <span className="font-medium text-muted text-sm">
            {t.footer.otherSite}
          </span>
          <OtherLogo className="text-[22px]" />
          <ArrowRight aria-hidden size={18} />
        </a>
      </div>
      <p className="col-span-2 m-0 max-w-[980px] text-pretty font-medium text-muted text-xs lg:order-4 lg:col-span-4">
        {t.footer.legal}
      </p>
    </footer>
  )
}

/** En-tête, menu et pied de page communs. */
export function SiteShell({
  site,
  start,
  links,
  menuOnly = [],
}: {
  site: Site
  /** Bouton d'appel d'un visiteur, qui passe d'abord par la connexion. */
  start: { label: string; retour: string }
  links: SiteLink[]
  /** Liens du menu du compte, absents de la barre. */
  menuOnly?: SiteLink[]
}) {
  const { t } = useLanguage()
  const me = useMe()
  const Logo = SITES[site]
  // L'accueil : le tableau de bord une fois connecté, sinon la présentation du site.
  const all: SiteLink[] = [{ to: '/', label: t.nav.home }, ...links]
  const waiting = all.filter(({ badge }) => badge)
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
            <div className="flex items-center gap-5">
              <Link
                className="inline-flex min-h-11 items-center font-semibold text-ink text-nav underline hover:text-primary"
                to="/connexion"
              >
                {t.nav.signIn}
              </Link>
              <Button asChild size="sm">
                <Link search={{ retour: start.retour }} to="/connexion">
                  {start.label}
                </Link>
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
        menu={<MobileMenu links={[...all, ...menuOnly]} me={me} />}
        mobileAside={
          me ? (
            waiting.map(({ label, badge, to }) => (
              <Link
                className="inline-flex min-h-11 min-w-11 items-center justify-center no-underline"
                key={label}
                to={to}
              >
                {badge && <Badge {...badge} />}
              </Link>
            ))
          ) : (
            <Link
              className="inline-flex min-h-11 items-center font-semibold text-ink text-nav underline"
              to="/connexion"
            >
              {t.nav.signIn}
            </Link>
          )
        }
        nav={all.map(({ label, badge, ...link }) => (
          <Link
            activeOptions={{ exact: link.to === '/', includeHash: true }}
            className={navLink}
            key={label}
            {...link}
          >
            {label}
            {badge && <Badge {...badge} />}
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
      <Footer site={site} />
      <Toaster />
    </div>
  )
}

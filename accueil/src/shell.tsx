import { Link, Outlet } from '@tanstack/react-router'
import { LanguageSelect } from '@zychid/ui/site/shell'

import { useLanguage } from './texts'

export function Shell() {
  const { t } = useLanguage()
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-[60px] shrink-0 items-center justify-between px-5 lg:h-[76px] lg:px-14">
        <Link
          className="display inline-flex min-h-11 items-center text-[31px] text-ink no-underline"
          to="/"
        >
          Zychid
        </Link>
        <LanguageSelect />
      </header>
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <footer className="bg-surface px-5 pt-3 pb-6 lg:px-14">
        <Link
          className="inline-flex min-h-11 items-center font-semibold text-ink text-sm no-underline hover:text-primary"
          to="/mentions"
        >
          {t.footer.notices}
        </Link>
        <p className="m-0 max-w-[980px] text-pretty font-medium text-muted text-xs">
          {t.footer.legal}
        </p>
      </footer>
    </div>
  )
}

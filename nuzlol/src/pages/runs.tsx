import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { EmptyState } from '@zychid/ui/feedback'
import { PageTitle, SectionTitle } from '@zychid/ui/layout'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import { ArrowRight } from 'lucide-react'

import { queries } from '../api'
import { RunGrid } from '../components/runs'
import { useLanguage } from '../i18n'

export function RunsPage() {
  const { t } = useLanguage()
  const { data, error } = useQuery(queries.runs)
  useTitle(t.runs.title)
  if (error) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  const active = data.filter((run) => !run.endedAt)
  const done = data.filter((run) => run.endedAt)
  const start = (
    <Button asChild>
      <Link to="/commencer">
        {t.nav.start}
        <ArrowRight aria-hidden />
      </Link>
    </Button>
  )
  const count = (value: number) => (
    <span className="num text-[26px] text-muted leading-[29px]">{value}</span>
  )
  return (
    <Page>
      <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
        <PageTitle size={data.length ? 'md' : 'lg'}>{t.runs.title}</PageTitle>
        {active.length > 0 && start}
      </div>
      <section className="flex flex-col gap-3.5">
        <SectionTitle aside={active.length > 0 && count(active.length)}>
          {t.runs.active}
        </SectionTitle>
        {active.length > 0 ? (
          <RunGrid className="xl:grid-cols-2" runs={active} />
        ) : (
          <EmptyState
            text={done.length ? t.home.idleText : t.runs.emptyText}
            title={done.length ? t.home.idleTitle : t.runs.emptyTitle}
          >
            {start}
          </EmptyState>
        )}
      </section>
      <section className="flex flex-col gap-3.5">
        <SectionTitle aside={done.length > 0 && count(done.length)}>
          {t.runs.done}
        </SectionTitle>
        {done.length > 0 ? (
          <RunGrid runs={done} />
        ) : (
          <p className="m-0 text-muted text-nav">{t.runs.doneText}</p>
        )}
      </section>
    </Page>
  )
}

import { Link } from '@tanstack/react-router'

import { Button } from '../button'
import { Versus } from '../champion'
import { Skeleton } from '../feedback'
import { ApiError, queryClient } from './api'
import { HEROES, useChampions } from './champions'
import { useLanguage } from './language'
import { Page } from './page'
import { useTitle } from './title'

function Notice({
  title,
  text,
  retry,
}: {
  title: string
  text: string
  retry?: boolean
}) {
  const { t } = useLanguage()
  const { art } = useChampions()
  useTitle(title)
  return (
    <Versus
      className="items-start"
      height={560}
      {...art(HEROES.yasuo)}
      tone="ground"
      width="52%"
    >
      <h1 className="display m-0 text-[60px] leading-[58px] lg:text-[92px] lg:leading-[88px]">
        {title}
      </h1>
      <p className="mt-4 mb-6 max-w-[460px] text-lead">{text}</p>
      {retry ? (
        <Button
          onClick={() => {
            queryClient.clear()
            location.reload()
          }}
        >
          {t.retry}
        </Button>
      ) : (
        <Button asChild>
          <Link to="/">{t.backHome}</Link>
        </Button>
      )}
    </Versus>
  )
}

export function Missing() {
  const { t } = useLanguage()
  return <Notice text={t.problems.missingText} title={t.problems.missing} />
}

export function Problem({ error }: { error: unknown }) {
  const { t } = useLanguage()
  const status = error instanceof ApiError ? error.status : 500
  if (status === 404 || status === 400) {
    return <Missing />
  }
  if (status === 403) {
    return <Notice text={t.problems.privateText} title={t.problems.private} />
  }
  return <Notice retry text={t.problems.brokenText} title={t.problems.broken} />
}

export function Loading() {
  const { t } = useLanguage()
  return (
    <Page>
      <span className="sr-only" role="status">
        {t.loading}
      </span>
      <Skeleton className="h-[88px] w-3/5 max-w-[480px]" />
      <Skeleton className="h-[300px]" />
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
    </Page>
  )
}

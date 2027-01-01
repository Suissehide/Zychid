import { useMutation } from '@tanstack/react-query'
import { Note } from '@zychid/ui/data'
import { toast } from '@zychid/ui/feedback'
import { api, queryClient } from '@zychid/ui/site/api'
import { RefreshButton } from '@zychid/ui/site/refresh'
import { CircleCheck, TriangleAlert } from 'lucide-react'

import type { Run } from '../api'
import { useLanguage } from '../i18n'

export function Freshness({ run }: { run: Run }) {
  const { t, ago, time, errorText } = useLanguage()
  const refresh = useMutation({
    mutationFn: () => api<Run>(`/runs/${run.id}/refresh`, 'POST'),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['runs', run.id] }),
    onError: (error) => toast(errorText(error), 'error'),
  })
  const down = run.readAt ? t.run.down(time(run.readAt)) : t.run.downNever
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <div aria-live="polite">
        {run.readFailed ? (
          <Note className="text-loss" icon={TriangleAlert}>
            {down}
          </Note>
        ) : (
          <Note className="text-muted" icon={CircleCheck}>
            {run.readAt ? t.run.upToDate(ago(run.readAt)) : t.run.never}
          </Note>
        )}
      </div>
      {run.isMine && (
        <RefreshButton
          isReading={refresh.isPending}
          nextReadAt={run.nextReadAt}
          onClick={() => refresh.mutate()}
        />
      )}
    </div>
  )
}

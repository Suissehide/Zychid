import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Banner, EmptyState } from '@zychid/ui/feedback'
import {
  Checkbox,
  ChoiceCards,
  focusError,
  SelectField,
  TextField,
} from '@zychid/ui/field'
import { PageTitle, SectionTitle } from '@zychid/ui/layout'
import {
  api,
  queries as common,
  type RiotAccount,
  refresh,
} from '@zychid/ui/site/api'
import { HEROES, useChampions } from '@zychid/ui/site/champions'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useRankName } from '@zychid/ui/site/riot-account'
import { useTitle } from '@zychid/ui/site/title'
import { ArrowRight, Dices, Link2 } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'

import { queries } from '../api'
import { FaceDown, Revealed, Turning } from '../components/draw'
import { RulesRecap } from '../components/rules'
import { useLanguage } from '../i18n'

interface Drawn {
  id: string
  starters: number[]
}

export function CreatePage() {
  const { t } = useLanguage()
  const { data, error } = useQuery(common.accounts)
  useTitle(t.create.title)
  const [drawn, setDrawn] = useState<Drawn>()
  if (error) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  if (drawn) {
    return <Draw {...drawn} />
  }
  if (data.length === 0) {
    return (
      <Page>
        <PageTitle>{t.create.title}</PageTitle>
        <EmptyState text={t.create.noAccountText} title={t.create.noAccount}>
          <Button asChild>
            <Link search={{ retour: '/commencer' }} to="/lier">
              <Link2 aria-hidden />
              {t.account.link}
            </Link>
          </Button>
        </EmptyState>
      </Page>
    )
  }
  return <CreateForm accounts={data} onDrawn={setDrawn} />
}

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((one) => one !== value) : [...list, value]

function CreateForm({
  accounts,
  onDrawn,
}: {
  accounts: RiotAccount[]
  onDrawn: (drawn: Drawn) => void
}) {
  const { t, errorText } = useLanguage()
  const { art } = useChampions()
  const rankName = useRankName()
  const groups = useQuery(queries.groups)
  const [name, setName] = useState('')
  const [accountIds, setAccountIds] = useState(
    accounts.slice(0, 1).map(({ id }) => id),
  )
  const [queues, setQueues] = useState([420])
  const [captureOn, setCaptureOn] = useState<'kills' | 'assists'>('kills')
  const [visibility, setVisibility] = useState<'public' | 'private'>('public')
  const [groupId, setGroupId] = useState('')
  const [tried, setTried] = useState(false)
  const create = useMutation({
    mutationFn: () =>
      api<Drawn>('/runs', 'POST', {
        name: name.trim(),
        accountIds,
        queues,
        captureOn,
        isPublic: visibility === 'public',
        ...(groupId && { groupId }),
      }),
    onSuccess: (drawn) => {
      refresh('runs')
      refresh('groups')
      refresh('riot')
      onDrawn(drawn)
    },
  })
  const isValid = Boolean(name.trim() && accountIds.length && queues.length)
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTried(true)
    if (!isValid) {
      focusError(event.currentTarget)
    } else if (!create.isPending) {
      create.mutate()
    }
  }
  const problem = (isWrong: boolean, text: string) =>
    tried && isWrong ? (
      <span className="font-semibold text-loss text-xs" role="alert">
        {text}
      </span>
    ) : null

  return (
    <Page>
      <PageTitle>{t.create.title}</PageTitle>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,12fr)_minmax(0,7fr)] lg:gap-20">
        <form className="flex flex-col gap-6" noValidate onSubmit={submit}>
          <TextField
            error={tried && !name.trim() && t.create.nameError}
            hint={t.create.nameHint}
            label={t.create.name}
            maxLength={32}
            onChange={(event) => setName(event.target.value)}
            value={name}
          />
          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-1.5 p-0 font-bold text-sm">
              {t.create.accounts}
            </legend>
            {accounts.map((account) => (
              <Checkbox
                checked={accountIds.includes(account.id)}
                hint={
                  account.tier
                    ? `${rankName(account)}, ${account.leaguePoints ?? 0} LP`
                    : t.account.unranked
                }
                key={account.id}
                label={`${account.gameName}#${account.tagLine}`}
                onChange={() => setAccountIds(toggle(accountIds, account.id))}
              />
            ))}
            {problem(accountIds.length === 0, t.create.accountsError)}
          </fieldset>
          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-1.5 p-0 font-bold text-sm">
              {t.create.queues}
            </legend>
            <div className="flex flex-wrap gap-x-7">
              {[420, 440, 400].map((queue) => (
                <Checkbox
                  checked={queues.includes(queue)}
                  key={queue}
                  label={t.create.queue[queue]}
                  onChange={() => setQueues(toggle(queues, queue))}
                />
              ))}
            </div>
            {problem(queues.length === 0, t.create.queuesError)}
          </fieldset>
          <ChoiceCards
            legend={t.create.capture}
            name="capture"
            onChange={setCaptureOn}
            options={[
              { value: 'kills', title: t.create.kill, text: t.create.killText },
              {
                value: 'assists',
                title: t.create.assist,
                text: t.create.assistText,
              },
            ]}
            value={captureOn}
          />
          <ChoiceCards
            legend={t.create.visibility}
            name="visibility"
            onChange={setVisibility}
            options={[
              {
                value: 'public',
                title: t.status.public,
                text: t.create.publicText,
              },
              {
                value: 'private',
                title: t.status.private,
                text: t.create.privateText,
              },
            ]}
            value={visibility}
          />
          {groups.data && groups.data.length > 0 && (
            <SelectField
              label={t.create.group}
              onChange={(event) => setGroupId(event.target.value)}
              value={groupId}
            >
              <option value="">{t.create.noGroup}</option>
              {groups.data.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </SelectField>
          )}
          {create.error ? (
            <Banner title={errorText(create.error)} tone="error" />
          ) : (
            <Banner title={t.create.fixed}>{t.create.fixedText}</Banner>
          )}
          <Button block pending={create.isPending && t.sending} type="submit">
            <Dices aria-hidden />
            {t.create.draw}
          </Button>
        </form>
        <aside className="flex flex-col gap-4">
          <SectionTitle>{t.create.recap}</SectionTitle>
          <RulesRecap />
          <img
            alt=""
            className="aspect-[460/300] w-full bg-line object-cover max-lg:hidden"
            src={art(HEROES.ahri).image}
          />
        </aside>
      </div>
    </Page>
  )
}

const STEP_MS = 650

/** Deux temps par carte : elle tourne, puis elle se dévoile. */
function Draw({ id, starters }: Drawn) {
  const { t } = useLanguage()
  const { name } = useChampions()
  const last = starters.length * 2
  const [step, setStep] = useState(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ? last : 0,
  )
  useEffect(() => {
    scrollTo(0, 0)
    const timer = setInterval(
      () => setStep((current) => Math.min(last, current + 1)),
      STEP_MS,
    )
    return () => clearInterval(timer)
  }, [last])
  const shown = Math.floor(step / 2)
  const isDone = shown === starters.length
  const left = starters.length - shown
  const title = () => {
    if (isDone) {
      return t.draw.done
    }
    if (shown === 0) {
      return t.draw.ready
    }
    return shown === 1
      ? t.draw.yours(name(starters[0]))
      : (t.draw.left[left] ?? '')
  }
  return (
    <Page>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div aria-live="polite" className="flex flex-col gap-2">
          <PageTitle>{title()}</PageTitle>
          <span className="font-semibold text-muted">
            {isDone ? t.draw.luck : t.draw.count(shown)}
          </span>
        </div>
        {isDone ? (
          <Button asChild>
            <Link params={{ runId: id }} to="/runs/$runId">
              {t.draw.see}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        ) : (
          <Button onClick={() => setStep(last)} variant="secondary">
            {t.draw.skip}
          </Button>
        )}
      </div>
      <div className="grid grid-cols-6 gap-3 lg:grid-cols-5 lg:gap-5">
        {starters.map((championId, index) => {
          const size =
            index < 2
              ? 'col-span-3 aspect-[169/216] lg:col-span-1 lg:aspect-[249/360]'
              : 'col-span-2 aspect-[111/150] lg:col-span-1 lg:aspect-[249/360]'
          if (index < shown) {
            return (
              <Revealed
                championId={championId}
                className={size}
                key={championId}
              />
            )
          }
          return index === shown && step % 2 === 1 ? (
            <Turning className={size} key={championId} />
          ) : (
            <FaceDown className={size} key={championId} />
          )
        })}
      </div>
    </Page>
  )
}

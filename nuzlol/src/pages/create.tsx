import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Banner, EmptyState } from '@zychid/ui/feedback'
import {
  Checkbox,
  ChoiceCards,
  focusError,
  SelectField,
  Stepper,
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

import { DEFAULTS, queries, ROLES, type Settings } from '../api'
import { FaceDown, Revealed, Turning } from '../components/draw'
import { RulesRecap } from '../components/rules'
import { useLanguage } from '../i18n'

interface Drawn {
  id: string
  starters: number[]
}

export function CreatePage({ soulCode }: { soulCode?: string }) {
  const { t } = useLanguage()
  const { data, error } = useQuery(common.accounts)
  // Le lien ne sert qu'une fois : on ne le relit pas une fois l'équipe tirée.
  const host = useQuery({
    ...queries.soul(soulCode ?? ''),
    enabled: Boolean(soulCode),
    staleTime: Number.POSITIVE_INFINITY,
  })
  useTitle(t.create.title)
  const [drawn, setDrawn] = useState<Drawn>()
  if (drawn) {
    return <Draw {...drawn} />
  }
  if (host.error) {
    return <NoSoul error={host.error} />
  }
  if (error) {
    return <Problem error={error} />
  }
  if (!data || (soulCode && !host.data)) {
    return <Loading />
  }
  if (data.length === 0) {
    return (
      <Page>
        <PageTitle>{t.create.title}</PageTitle>
        <EmptyState text={t.create.noAccountText} title={t.create.noAccount}>
          <Button asChild>
            <Link
              search={{ retour: soulCode ? `/duo/${soulCode}` : '/commencer' }}
              to="/lier"
            >
              <Link2 aria-hidden />
              {t.account.link}
            </Link>
          </Button>
        </EmptyState>
      </Page>
    )
  }
  return (
    <CreateForm
      accounts={data}
      onDrawn={setDrawn}
      soul={
        soulCode && host.data ? { ...host.data, code: soulCode } : undefined
      }
    />
  )
}

/** Un lien Soul Link déjà pris, retiré, ou ouvert par celui qui l'a créé. */
function NoSoul({ error }: { error: Error }) {
  const { t, errorText } = useLanguage()
  return (
    <Page>
      <PageTitle>{t.modes.soul}</PageTitle>
      <Banner title={errorText(error)} tone="error" />
      <Button asChild className="self-start">
        <Link to="/commencer">{t.create.title}</Link>
      </Button>
    </Page>
  )
}

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((one) => one !== value) : [...list, value]

function CreateForm({
  accounts,
  onDrawn,
  soul,
}: {
  accounts: RiotAccount[]
  /** Le run qu'on rejoint : ses réglages valent pour les deux. */
  soul?: { code: string; player: string; name: string; settings: Settings }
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
  const [settings, setSettings] = useState<Settings>(soul?.settings ?? DEFAULTS)
  const [isSoul, setIsSoul] = useState(false)
  const change = (over: Partial<Settings>) =>
    setSettings((now) => ({ ...now, ...over }))
  const isShared = groups.data?.some(
    (group) => group.id === groupId && group.isShared,
  )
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
        settings: { starters, loyalty, energy, isHardcore, role },
        ...(soul ? { soulCode: soul.code } : { isSoul }),
      }),
    onSuccess: (drawn) => {
      refresh('runs')
      refresh('groups')
      refresh('riot')
      onDrawn(drawn)
    },
  })
  const { starters, loyalty, energy, isHardcore, role } = settings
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
          {soul && (
            <Banner title={t.soul.joins(soul.player)}>
              {t.soul.fixed(starters, loyalty, energy, isHardcore)}
            </Banner>
          )}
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
          <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
            <legend className="mb-1.5 p-0 font-bold text-sm">
              {t.modes.title}
            </legend>
            <SelectField
              hint={t.modes.roleHint}
              label={t.modes.role}
              onChange={(event) =>
                change({
                  role: ROLES.find((one) => one === event.target.value) ?? null,
                })
              }
              value={role ?? ''}
            >
              <option value="">{t.modes.anyRole}</option>
              {ROLES.map((one) => (
                <option key={one} value={one}>
                  {t.roles[one]}
                </option>
              ))}
            </SelectField>
            {!soul && (
              <div>
                <Checkbox
                  checked={isHardcore}
                  hint={t.modes.hardcoreText}
                  label={t.modes.hardcore}
                  onChange={() => change({ isHardcore: !isHardcore })}
                />
                <Checkbox
                  checked={isSoul}
                  hint={t.modes.soulText}
                  label={t.modes.soul}
                  onChange={() => setIsSoul(!isSoul)}
                />
              </div>
            )}
          </fieldset>
          {!soul && (
            <fieldset className="m-0 min-w-0 border-0 p-0">
              <legend className="mb-2 p-0 font-bold text-sm">
                {t.settings.title}
              </legend>
              <div className="flex flex-wrap gap-x-10 gap-y-4">
                {STEPPERS.map(([key, min, max]) => (
                  <Stepper
                    key={key}
                    label={t.settings[key]}
                    labels={{ less: t.settings.less, more: t.settings.more }}
                    max={max}
                    min={min}
                    onChange={(value) => change({ [key]: value })}
                    value={settings[key]}
                  />
                ))}
              </div>
              <p className="mt-2 mb-0 text-muted text-xs">{t.settings.hint}</p>
            </fieldset>
          )}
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
              hint={isShared && t.create.sharedGroup}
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
          <RulesRecap starters={starters} />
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

/** Chaque réglage et ses bornes, les mêmes que CHOICES dans back/src/main/domain/nuzlol/runs.ts. */
const STEPPERS = [
  ['starters', 3, 10],
  ['loyalty', 5, 20],
  ['energy', 2, 10],
] as const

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
    return shown === 1 ? t.draw.yours(name(starters[0])) : t.draw.left(left)
  }
  return (
    <Page>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div aria-live="polite" className="flex flex-col gap-2">
          <PageTitle>{title()}</PageTitle>
          <span className="font-semibold text-muted">
            {isDone ? t.draw.luck : t.draw.count(shown, starters.length)}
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
            index < 2 && starters.length % 3 === 2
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

import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Check, Plus, Timer } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'

import { Button } from '../button'
import { Versus } from '../champion'
import { cn } from '../cn'
import { Note } from '../data'
import { Banner } from '../feedback'
import { SelectField, TextField } from '../field'
import {
  ApiError,
  api,
  type Claim,
  queries,
  queryClient,
  type RiotAccount,
  refresh,
} from './api'
import { HEROES, useChampions } from './champions'
import { useLanguage } from './language'
import { Loading, Problem } from './problems'
import { AccountRow } from './riot-account'
import { useTitle } from './title'

const REGIONS = [
  ['euw1', { fr: 'Europe de l’Ouest', en: 'Europe West' }],
  ['eun1', { fr: 'Europe du Nord et de l’Est', en: 'Europe Nordic & East' }],
  ['tr1', { fr: 'Turquie', en: 'Türkiye' }],
  ['ru', { fr: 'Russie', en: 'Russia' }],
  ['me1', { fr: 'Moyen-Orient', en: 'Middle East' }],
  ['na1', { fr: 'Amérique du Nord', en: 'North America' }],
  ['br1', { fr: 'Brésil', en: 'Brazil' }],
  ['la1', { fr: 'Amérique latine Nord', en: 'Latin America North' }],
  ['la2', { fr: 'Amérique latine Sud', en: 'Latin America South' }],
  ['kr', { fr: 'Corée', en: 'Korea' }],
  ['jp1', { fr: 'Japon', en: 'Japan' }],
  ['oc1', { fr: 'Océanie', en: 'Oceania' }],
  ['sg2', { fr: 'Asie du Sud-Est', en: 'Southeast Asia' }],
  ['tw2', { fr: 'Taïwan', en: 'Taiwan' }],
  ['vn2', { fr: 'Vietnam', en: 'Vietnam' }],
] as const

type Linked = Omit<RiotAccount, 'activeRuns'>

export function LinkPage({ retour = '/' }: { retour?: string }) {
  const { t } = useLanguage()
  const { art } = useChampions()
  useTitle(t.account.link)
  const { data, error } = useQuery(queries.claim)
  const [linked, setLinked] = useState<Linked>()
  const [confirmed, setConfirmed] = useState(false)
  if (error) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  const setClaim = (claim: Claim | null) =>
    queryClient.setQueryData(queries.claim.queryKey, { claim })
  const { claim } = data
  const content = () => {
    if (linked) {
      return (
        <Done
          account={linked}
          onAgain={() => setLinked(undefined)}
          retour={retour}
        />
      )
    }
    if (claim?.takenByOther && !confirmed) {
      return (
        <Taken
          claim={claim}
          onCancel={() => setClaim(null)}
          onProve={() => setConfirmed(true)}
        />
      )
    }
    if (claim) {
      return (
        <Proof
          claim={claim}
          onCancel={() => setClaim(null)}
          onClaim={setClaim}
          onLinked={(account) => {
            setLinked(account)
            setClaim(null)
            refresh('riot', 'accounts')
          }}
        />
      )
    }
    return (
      <AskId
        onClaim={(next) => {
          setConfirmed(false)
          setClaim(next)
        }}
      />
    )
  }
  const step = linked ? 2 : Number(Boolean(claim))
  return (
    <Versus
      className="items-stretch"
      height={640}
      {...art(HEROES.garen)}
      imageHeight={160}
      tone="ground"
      width="49.3%"
    >
      <div className="flex max-w-[520px] flex-col gap-4">
        <Steps current={step} />
        {content()}
      </div>
    </Versus>
  )
}

function Steps({ current }: { current: number }) {
  const { t } = useLanguage()
  const colors = (index: number) => {
    if (index === current) {
      return 'bg-primary text-ground'
    }
    return index < current ? 'bg-ink text-ground' : 'bg-raised text-ink'
  }
  return (
    <ol className="m-0 flex list-none gap-5 p-0">
      {t.link.steps.map((label, index) => (
        <li
          aria-current={index === current ? 'step' : undefined}
          className={cn(
            'flex items-center gap-2 font-bold text-sm',
            index !== current && 'text-muted',
          )}
          key={label}
        >
          <span
            className={cn(
              'num grid size-7 place-items-center text-[20px]',
              colors(index),
            )}
          >
            {index < current ? <Check aria-hidden size={18} /> : index + 1}
          </span>
          {label}
        </li>
      ))}
    </ol>
  )
}

const Title = ({ children }: { children: string }) => (
  <h1 className="display m-0 text-[60px] leading-[58px] lg:text-[80px] lg:leading-[76px]">
    {children}
  </h1>
)

const isCode = (error: unknown, code: string) =>
  error instanceof ApiError && error.code === code

function AskId({ onClaim }: { onClaim: (claim: Claim) => void }) {
  const { t, locale, errorText } = useLanguage()
  const [riotId, setRiotId] = useState('')
  const [region, setRegion] = useState('euw1')
  const [isWrong, setIsWrong] = useState(false)
  const claim = useMutation({
    mutationFn: (body: object) => api<Claim>('/riot/claim', 'POST', body),
    onSuccess: onClaim,
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const [gameName = '', tagLine = ''] = riotId
      .split('#')
      .map((part) => part.trim())
    const isComplete = gameName.length >= 3 && tagLine.length >= 3
    setIsWrong(!isComplete)
    if (isComplete && !claim.isPending) {
      claim.mutate({ gameName, tagLine, region })
    }
  }
  const fieldError =
    isCode(claim.error, 'compte-introuvable') || isCode(claim.error, 'deja-lie')
  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={submit}>
      <Title>{t.link.title}</Title>
      <TextField
        autoComplete="off"
        error={
          (isWrong && t.link.riotIdError) ||
          (fieldError && errorText(claim.error))
        }
        hint={t.link.riotIdHint}
        label={t.link.riotId}
        maxLength={24}
        onChange={(event) => {
          setRiotId(event.target.value)
          setIsWrong(false)
          claim.reset()
        }}
        spellCheck={false}
        value={riotId}
      />
      <SelectField
        label={t.link.region}
        onChange={(event) => setRegion(event.target.value)}
        value={region}
      >
        {REGIONS.map(([id, names]) => (
          <option key={id} value={id}>
            {names[locale]}
          </option>
        ))}
      </SelectField>
      {claim.error && !fieldError && (
        <Banner title={errorText(claim.error)} tone="error" />
      )}
      <Button block pending={claim.isPending && t.sending} type="submit">
        {t.continue}
        <ArrowRight aria-hidden />
      </Button>
    </form>
  )
}

function Taken({
  claim,
  onProve,
  onCancel,
}: {
  claim: Claim
  onProve: () => void
  onCancel: () => void
}) {
  const { t } = useLanguage()
  return (
    <>
      <Title>{`${claim.gameName}#${claim.tagLine}`}</Title>
      <Banner title={t.link.taken} tone="alert">
        {t.link.takenText}
      </Banner>
      <Button block onClick={onProve}>
        {t.link.prove}
      </Button>
      <Button block onClick={onCancel} variant="secondary">
        {t.link.other}
      </Button>
    </>
  )
}

function useCountdown(date: string) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  return Math.max(0, Math.ceil((new Date(date).getTime() - now) / 1000))
}

function Proof({
  claim,
  onClaim,
  onCancel,
  onLinked,
}: {
  claim: Claim
  onClaim: (claim: Claim) => void
  onCancel: () => void
  onLinked: (account: Linked) => void
}) {
  const { t, errorText } = useLanguage()
  const { icon } = useChampions()
  const left = useCountdown(claim.expiresAt)
  const verify = useMutation({
    mutationFn: () => api<Linked>('/riot/claim/verify', 'POST'),
    onSuccess: onLinked,
    onError: (error) => {
      if (isCode(error, 'riot')) {
        refresh('riot', 'claim')
      }
    },
  })
  const again = useMutation({
    mutationFn: () =>
      api<Claim>('/riot/claim', 'POST', {
        gameName: claim.gameName,
        tagLine: claim.tagLine,
        region: claim.region,
      }),
    onSuccess: (next) => {
      verify.reset()
      onClaim(next)
    },
  })
  const isLate = left === 0 || isCode(verify.error, 'delai')
  const banner = () => {
    if (isLate) {
      return (
        <Banner title={t.link.late} tone="error">
          {t.link.lateText}
        </Banner>
      )
    }
    if (isCode(verify.error, 'icone')) {
      return (
        <Banner title={t.link.notYet} tone="alert">
          {t.link.notYetText}
        </Banner>
      )
    }
    if (isCode(verify.error, 'riot')) {
      return (
        <Banner title={t.link.down} tone="error">
          {t.link.downText}
        </Banner>
      )
    }
    const error = verify.error ?? again.error
    return error ? <Banner title={errorText(error)} tone="error" /> : null
  }
  return (
    <>
      <Title>{t.link.proveTitle}</Title>
      <div className="flex items-end gap-5">
        <figure className="m-0 flex flex-col gap-2">
          <span className="grid size-[190px] place-items-center bg-primary lg:size-[220px]">
            <img alt="" className="size-[76%]" src={icon(claim.iconId)} />
          </span>
          <figcaption className="font-bold text-sm">{t.link.target}</figcaption>
        </figure>
        <figure className="m-0 flex flex-col gap-2">
          <img
            alt=""
            className="size-[85px] bg-raised lg:size-[110px]"
            src={icon(claim.currentIconId)}
          />
          <figcaption className="font-bold text-sm">
            {t.link.current}
          </figcaption>
        </figure>
      </div>
      <div>
        <span className="font-semibold text-muted text-sm">
          {t.link.where}, {claim.gameName}#{claim.tagLine}
        </span>
        <p className="m-0 font-semibold">{t.link.how}</p>
      </div>
      <div aria-live="polite">{banner()}</div>
      {!isLate && (
        <div className="flex items-center justify-between">
          <Note icon={Timer}>{t.link.left}</Note>
          <span className="num text-[44px] leading-[48px]">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </span>
        </div>
      )}
      {isLate ? (
        <Button
          block
          onClick={() => again.mutate()}
          pending={again.isPending && t.sending}
        >
          {t.link.again}
        </Button>
      ) : (
        <Button
          block
          onClick={() => verify.mutate()}
          pending={verify.isPending && t.link.verifying}
        >
          <Check aria-hidden />
          {t.link.verify}
        </Button>
      )}
      <Button block onClick={onCancel} size="sm" variant="ghost">
        {t.link.other}
      </Button>
    </>
  )
}

function Done({
  account,
  retour,
  onAgain,
}: {
  account: Linked
  retour: string
  onAgain: () => void
}) {
  const { t } = useLanguage()
  return (
    <>
      <Title>{t.link.doneTitle}</Title>
      <AccountRow account={account} />
      <Button asChild block>
        <Link to={retour}>
          {t.continue}
          <ArrowRight aria-hidden />
        </Link>
      </Button>
      <Button block onClick={onAgain} variant="secondary">
        <Plus aria-hidden />
        {t.link.addAnother}
      </Button>
    </>
  )
}

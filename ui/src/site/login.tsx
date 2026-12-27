import { useQuery } from '@tanstack/react-query'
import { Link, Navigate } from '@tanstack/react-router'
import { type MouseEvent, type ReactNode, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { Versus } from '../champion'
import { Banner } from '../feedback'
import { TextField } from '../field'
import { BrandTile } from '../logos'
import { type Provider, queries, useMe } from './api'
import { HEROES, useChampions } from './champions'
import { EmailForm } from './email-form'
import { useLanguage } from './language'
import { useTitle } from './title'

export const PROVIDERS: Record<Provider, string> = {
  discord: 'Discord',
  google: 'Google',
}

export const providerUrl = (
  provider: Provider,
  options: { invite?: string; next?: string },
) => {
  const search = new URLSearchParams(
    Object.entries(options).filter(([, value]) => value),
  )
  return `/api/auth/${provider}/start${search.size ? `?${search}` : ''}`
}

const button =
  'flex min-h-[50px] items-center gap-3.5 bg-raised py-1.5 pr-5 pl-1.5 font-bold text-ink no-underline hover:bg-line'
const textLink =
  'inline-flex min-h-11 items-center self-start font-semibold text-ink text-sm underline underline-offset-4 hover:text-primary'
const letter =
  'display grid size-[38px] place-items-center bg-ink text-[28px] text-ground leading-none'

interface EntryProps {
  erreur?: string
  invitation?: string
  retour?: string
}

/** Pour qui a déjà un compte : aucun code demandé. */
export function LoginPage({ erreur, invitation, retour }: EntryProps) {
  const { t } = useLanguage()
  const { data } = useQuery(queries.providers)
  return (
    <Entry
      erreur={erreur}
      retour={retour}
      tab={t.nav.signIn}
      text={t.login.text}
      title={t.login.title}
    >
      <ProviderLinks invite={invitation} next={retour} />
      {data?.devLogin && (
        <a className={button} href="/api/auth/dev">
          <span aria-hidden className={letter}>
            {t.site[0]}
          </span>
          {t.login.demo}
        </a>
      )}
      <EmailForm isNew={false} retour={retour} title={t.email.signInTitle} />
      <div className="flex flex-wrap items-center justify-between gap-x-5">
        <Link
          className={textLink}
          search={{ invitation, retour }}
          to="/inscription"
        >
          {t.email.isNew}
        </Link>
        {data?.passwordReset && (
          <Link className={textLink} to="/mot-de-passe">
            {t.email.forgot}
          </Link>
        )}
      </div>
    </Entry>
  )
}

/** Le code d'invitation d'abord, puis Discord, Google ou l'e-mail. */
export function SignUpPage({ erreur, invitation = '', retour }: EntryProps) {
  const { t } = useLanguage()
  const { data } = useQuery(queries.providers)
  const [invite, setInvite] = useState(invitation)
  const [codeError, setCodeError] = useState(
    erreur === 'invitation' && invitation ? t.login.codeError : '',
  )
  const field = useRef<HTMLInputElement>(null)
  // Le lien d'un groupe ou d'un défi vaut un code, tant qu'il n'est pas refusé.
  const [hasLink, setHasLink] = useState(Boolean(invitation) && !codeError)
  const refuse = (error: string) => {
    // Le champ peut n'apparaître qu'à cet instant.
    flushSync(() => {
      setHasLink(false)
      setCodeError(error)
    })
    field.current?.focus()
  }
  const checkCode = () => {
    const isMissing = data?.inviteRequired && !invite.trim()
    if (isMissing) {
      refuse(t.signUp.codeMissing)
    }
    return !isMissing
  }
  return (
    <Entry
      erreur={erreur === 'invitation' && !invitation ? 'nouveau' : erreur}
      retour={retour}
      tab={t.signUp.title}
      text={data?.inviteRequired ? t.signUp.text : undefined}
      title={t.signUp.title}
    >
      {data?.inviteRequired && hasLink && (
        <Banner title={t.signUp.invited}>{t.signUp.invitedText}</Banner>
      )}
      {data?.inviteRequired && !hasLink && (
        <TextField
          autoComplete="off"
          autoFocus={erreur === 'invitation'}
          error={codeError}
          hint={t.login.codeHint}
          label={t.login.code}
          onChange={(event) => {
            setInvite(event.target.value)
            setCodeError('')
          }}
          placeholder="ABCD-1234"
          ref={field}
          value={invite}
        />
      )}
      {data?.inviteRequired && data.providers.length > 0 && (
        <h2 className="display m-0 mt-2 text-[28px] leading-7">
          {t.signUp.choose}
        </h2>
      )}
      <ProviderLinks
        invite={invite.trim()}
        next={retour}
        onClick={(event) => {
          if (!checkCode()) {
            event.preventDefault()
          }
        }}
      />
      <EmailForm
        canSend={checkCode}
        invite={invite.trim()}
        isNew
        onInviteRefused={() => refuse(t.login.codeError)}
        retour={retour}
        title={t.signUp.withEmail}
      />
      <Link
        className={textLink}
        search={{ invitation, retour }}
        to="/connexion"
      >
        {t.email.isKnown}
      </Link>
    </Entry>
  )
}

function Entry({
  erreur,
  retour,
  tab,
  title,
  text,
  children,
}: Omit<EntryProps, 'invitation'> & {
  tab: string
  title: string
  text?: string
  children: ReactNode
}) {
  const { t } = useLanguage()
  const me = useMe()
  const { art } = useChampions()
  useTitle(tab)
  if (me && !erreur) {
    return <Navigate href={retour ?? '/'} replace to="." />
  }
  const problem = erreur ? t.login.problems[erreur] : undefined
  return (
    <Versus
      className="items-stretch"
      height={640}
      {...art(HEROES.lux)}
      imageHeight={200}
      tone="ground"
      width="56.25%"
    >
      <div className="flex max-w-[480px] flex-col gap-3.5">
        <h1 className="display m-0 text-[60px] leading-[58px] lg:text-[80px] lg:leading-[76px]">
          {title}
        </h1>
        {text && <p className="m-0 mb-2 font-semibold">{text}</p>}
        {problem && (
          <Banner title={problem[0]} tone="error">
            {problem[1]}
          </Banner>
        )}
        {children}
      </div>
    </Versus>
  )
}

function ProviderLinks({
  invite,
  next,
  onClick,
}: {
  invite?: string
  next?: string
  onClick?: (event: MouseEvent) => void
}) {
  const { t } = useLanguage()
  const { data } = useQuery(queries.providers)
  return data?.providers.map((provider) => (
    <a
      className={button}
      href={providerUrl(provider, { invite, next })}
      key={provider}
      onClick={onClick}
    >
      <BrandTile brand={provider} />
      {t.login.with(PROVIDERS[provider])}
    </a>
  ))
}

import { useQuery } from '@tanstack/react-query'
import { Navigate } from '@tanstack/react-router'
import { useRef, useState } from 'react'

import { Versus } from '../champion'
import { Banner } from '../feedback'
import { TextField } from '../field'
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
const letter =
  'display grid size-[38px] place-items-center bg-ink text-[28px] text-ground leading-none'

export function LoginPage({
  erreur,
  invitation = '',
  retour,
}: {
  erreur?: string
  invitation?: string
  retour?: string
}) {
  const { t } = useLanguage()
  const me = useMe()
  const { art } = useChampions()
  const { data } = useQuery(queries.providers)
  const [invite, setInvite] = useState(invitation)
  const [isRefused, setIsRefused] = useState(erreur === 'invitation')
  const inviteField = useRef<HTMLInputElement>(null)
  useTitle(t.nav.signIn)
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
        <h1 className="display m-0 text-[60px] leading-[58px] lg:text-[88px] lg:leading-[80px]">
          {t.login.title}
        </h1>
        <p className="m-0 mb-2 font-semibold">{t.login.text}</p>
        {problem && (
          <Banner title={problem[0]} tone="error">
            {problem[1]}
          </Banner>
        )}
        {data?.providers.map((provider) => (
          <a
            className={button}
            href={providerUrl(provider, {
              invite: invite.trim(),
              next: retour,
            })}
            key={provider}
          >
            <span aria-hidden className={letter}>
              {PROVIDERS[provider][0]}
            </span>
            {t.login.with(PROVIDERS[provider])}
          </a>
        ))}
        {data?.devLogin && (
          <a className={button} href="/api/auth/dev">
            <span aria-hidden className={letter}>
              {t.site[0]}
            </span>
            {t.login.demo}
          </a>
        )}
        {data?.inviteRequired && (
          <TextField
            autoComplete="off"
            autoFocus={erreur === 'invitation'}
            error={isRefused && t.login.codeError}
            hint={t.login.codeHint}
            label={t.login.code}
            onChange={(event) => {
              setInvite(event.target.value)
              setIsRefused(false)
            }}
            placeholder="ABCD-1234"
            ref={inviteField}
            value={invite}
          />
        )}
        {data && (
          <EmailForm
            canReset={data.passwordReset}
            invite={invite.trim()}
            onInviteRefused={() => {
              setIsRefused(true)
              inviteField.current?.focus()
            }}
            retour={retour}
            startsNew={Boolean(invitation)}
          />
        )}
      </div>
    </Versus>
  )
}

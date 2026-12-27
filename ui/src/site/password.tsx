import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { type FormEvent, type ReactNode, useState } from 'react'

import { Button } from '../button'
import { Versus } from '../champion'
import { Banner } from '../feedback'
import { focusError } from '../field'
import { api } from './api'
import { HEROES, useChampions } from './champions'
import {
  EmailField,
  isCode,
  isEmail,
  isLongEnough,
  PasswordField,
} from './email-form'
import { useLanguage } from './language'
import { useTitle } from './title'

/** Demander un lien par e-mail, puis choisir un nouveau mot de passe avec son jeton. */
export function PasswordPage({ jeton }: { jeton?: string }) {
  const { t } = useLanguage()
  const { art } = useChampions()
  const title = jeton ? t.email.newTitle : t.email.forgot
  useTitle(title)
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
        {jeton ? <NewPassword token={jeton} /> : <AskLink />}
      </div>
    </Versus>
  )
}

const OtherPage = ({ to, children }: { to: string; children: ReactNode }) => (
  <Button asChild block variant="secondary">
    <Link to={to}>{children}</Link>
  </Button>
)

function AskLink() {
  const { t, errorText } = useLanguage()
  const [email, setEmail] = useState('')
  const [tried, setTried] = useState(false)
  const ask = useMutation({
    mutationFn: () => api('/auth/password/forgot', 'POST', { email }),
  })
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTried(true)
    if (!isEmail(email)) {
      focusError(event.currentTarget)
    } else if (!ask.isPending) {
      ask.mutate()
    }
  }
  if (ask.isSuccess) {
    return (
      <>
        <Banner title={t.email.sent}>{t.email.sentText(email.trim())}</Banner>
        <OtherPage to="/connexion">{t.email.backToSignIn}</OtherPage>
      </>
    )
  }
  return (
    <form className="flex flex-col gap-3.5" noValidate onSubmit={submit}>
      <p className="m-0 mb-2 font-semibold">{t.email.forgotText}</p>
      <EmailField
        error={tried && !isEmail(email) && t.email.emailError}
        onChange={(event) => setEmail(event.target.value)}
        value={email}
      />
      {ask.error && <Banner title={errorText(ask.error)} tone="error" />}
      <Button block pending={ask.isPending && t.sending} type="submit">
        {t.email.send}
      </Button>
      <OtherPage to="/connexion">{t.email.backToSignIn}</OtherPage>
    </form>
  )
}

function NewPassword({ token }: { token: string }) {
  const { t, errorText } = useLanguage()
  const [password, setPassword] = useState('')
  const [tried, setTried] = useState(false)
  const save = useMutation({
    mutationFn: () => api('/auth/password/reset', 'POST', { token, password }),
    onSuccess: () => location.assign('/'),
  })
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTried(true)
    if (!isLongEnough(password)) {
      focusError(event.currentTarget)
    } else if (!save.isPending) {
      save.mutate()
    }
  }
  if (isCode(save.error, 'lien-expire')) {
    return (
      <>
        <Banner title={errorText(save.error)} tone="error" />
        <OtherPage to="/mot-de-passe">{t.email.askAgain}</OtherPage>
      </>
    )
  }
  return (
    <form className="flex flex-col gap-3.5" noValidate onSubmit={submit}>
      <p className="m-0 mb-2 font-semibold">{t.email.newText}</p>
      <PasswordField
        autoComplete="new-password"
        error={tried && !isLongEnough(password) && t.email.passwordShort}
        hint={t.email.passwordHint}
        label={t.email.newPassword}
        onChange={(event) => setPassword(event.target.value)}
        value={password}
      />
      {save.error && <Banner title={errorText(save.error)} tone="error" />}
      <Button
        block
        pending={(save.isPending || save.isSuccess) && t.sending}
        type="submit"
      >
        {t.email.save}
      </Button>
    </form>
  )
}

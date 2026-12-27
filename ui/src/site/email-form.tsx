import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { type ComponentProps, type FormEvent, useState } from 'react'

import { Button } from '../button'
import { Banner, Dialog, toast } from '../feedback'
import { focusError, TextField } from '../field'
import { ApiError, api, refresh } from './api'
import { useLanguage } from './language'

const MIN_PASSWORD = 10

export const isEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
export const isLongEnough = (password: string) =>
  password.length >= MIN_PASSWORD
export const isCode = (error: unknown, code: string) =>
  error instanceof ApiError && error.code === code

type FieldProps = Omit<ComponentProps<typeof TextField>, 'label'>

export function EmailField(props: FieldProps) {
  const { t } = useLanguage()
  return (
    <TextField
      autoComplete="username"
      label={t.email.email}
      maxLength={254}
      type="email"
      {...props}
    />
  )
}

export const PasswordField = (props: ComponentProps<typeof TextField>) => (
  <TextField
    autoComplete="current-password"
    maxLength={200}
    type="password"
    {...props}
  />
)

function useErrors(values: {
  isNew: boolean
  displayName: string
  email: string
  password: string
}) {
  const { t } = useLanguage()
  const { isNew, displayName, email, password } = values
  return {
    name: isNew && !displayName.trim() && t.account.nameError,
    email: !isEmail(email) && t.email.emailError,
    password: isNew
      ? !isLongEnough(password) && t.email.passwordShort
      : !password && t.email.passwordMissing,
  }
}

/** Se connecter ou s'inscrire avec un e-mail et un mot de passe. */
export function EmailForm({
  invite,
  retour = '/',
  canReset,
  startsNew,
  onInviteRefused,
}: {
  invite: string
  retour?: string
  canReset: boolean
  startsNew: boolean
  onInviteRefused: () => void
}) {
  const { t, locale, errorText } = useLanguage()
  const [isNew, setIsNew] = useState(startsNew)
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tried, setTried] = useState(false)
  const enter = useMutation({
    mutationFn: () =>
      isNew
        ? api('/auth/password/sign-up', 'POST', {
            email,
            password,
            displayName,
            locale,
            invite,
          })
        : api('/auth/password/sign-in', 'POST', { email, password }),
    // Page rechargée : rien de ce qu'a vu le visiteur ne reste en mémoire.
    onSuccess: () => location.assign(retour),
    onError: (error) => {
      if (isCode(error, 'invitation')) {
        onInviteRefused()
      }
    },
  })
  const isTaken = isCode(enter.error, 'adresse-prise')
  const errors = useErrors({ isNew, displayName, email, password })
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTried(true)
    if (errors.name || errors.email || errors.password) {
      focusError(event.currentTarget)
    } else if (!enter.isPending) {
      enter.mutate()
    }
  }
  return (
    <form
      className="mt-2 flex flex-col gap-3.5 border-line border-t-2 pt-5"
      noValidate
      onSubmit={submit}
    >
      <h2 className="display m-0 text-[28px] leading-7">
        {isNew ? t.email.signUpTitle : t.email.signInTitle}
      </h2>
      {isNew && (
        <TextField
          autoComplete="nickname"
          error={tried && errors.name}
          hint={t.account.nameHint}
          label={t.account.name}
          maxLength={16}
          onChange={(event) => setDisplayName(event.target.value)}
          value={displayName}
        />
      )}
      <EmailField
        error={(tried && errors.email) || (isTaken && errorText(enter.error))}
        onChange={(event) => {
          setEmail(event.target.value)
          enter.reset()
        }}
        value={email}
      />
      <PasswordField
        autoComplete={isNew ? 'new-password' : 'current-password'}
        error={tried && errors.password}
        hint={isNew && t.email.passwordHint}
        label={t.email.password}
        onChange={(event) => setPassword(event.target.value)}
        value={password}
      />
      {enter.error && !isTaken && !isCode(enter.error, 'invitation') && (
        <Banner title={errorText(enter.error)} tone="error" />
      )}
      <Button
        block
        pending={(enter.isPending || enter.isSuccess) && t.sending}
        type="submit"
      >
        {isNew ? t.email.signUp : t.email.signIn}
      </Button>
      <OtherWays
        canReset={canReset}
        isNew={isNew}
        onSwitch={() => {
          setIsNew(!isNew)
          setTried(false)
          enter.reset()
        }}
      />
    </form>
  )
}

const textLink =
  'inline-flex min-h-11 items-center border-0 bg-transparent p-0 text-left font-semibold text-ink text-sm underline underline-offset-4 hover:text-primary'

function OtherWays({
  isNew,
  canReset,
  onSwitch,
}: {
  isNew: boolean
  canReset: boolean
  onSwitch: () => void
}) {
  const { t } = useLanguage()
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-5">
      <button className={textLink} onClick={onSwitch} type="button">
        {isNew ? t.email.isKnown : t.email.isNew}
      </button>
      {canReset && !isNew && (
        <Link className={textLink} to="/mot-de-passe">
          {t.email.forgot}
        </Link>
      )}
    </div>
  )
}

/** Ajoute l'e-mail à un compte Discord ou Google, ou change le mot de passe. */
export function EmailDialog({
  isLinked,
  open,
  onClose,
}: {
  isLinked: boolean
  open: boolean
  onClose: () => void
}) {
  const { t } = useLanguage()
  return (
    <Dialog
      onClose={onClose}
      open={open}
      title={isLinked ? t.email.changeTitle : t.email.addTitle}
    >
      <EmailSettings isLinked={isLinked} onClose={onClose} />
    </Dialog>
  )
}

function EmailSettings({
  isLinked,
  onClose,
}: {
  isLinked: boolean
  onClose: () => void
}) {
  const { t, errorText } = useLanguage()
  /** L'adresse à ajouter, ou le mot de passe actuel. */
  const [first, setFirst] = useState('')
  const [password, setPassword] = useState('')
  const [tried, setTried] = useState(false)
  const save = useMutation({
    mutationFn: () =>
      isLinked
        ? api('/me/password', 'PATCH', { current: first, password })
        : api('/me/password', 'POST', { email: first, password }),
    onSuccess: () => {
      refresh('me')
      toast(isLinked ? t.email.changed : t.email.added)
      onClose()
    },
  })
  const firstError = isLinked
    ? !first && t.email.passwordMissing
    : !isEmail(first) && t.email.emailError
  const passwordError = !isLongEnough(password) && t.email.passwordShort
  const isAboutFirst =
    isCode(save.error, 'mot-de-passe') || isCode(save.error, 'adresse-prise')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTried(true)
    if (firstError || passwordError) {
      focusError(event.currentTarget)
    } else if (!save.isPending) {
      save.mutate()
    }
  }
  const firstField = {
    error: (tried && firstError) || (isAboutFirst && errorText(save.error)),
    onChange: (event: { target: { value: string } }) => {
      setFirst(event.target.value)
      save.reset()
    },
    value: first,
  }
  return (
    <form className="flex flex-col gap-3.5" noValidate onSubmit={submit}>
      {isLinked ? (
        <>
          <p className="m-0 text-nav">{t.email.newText}</p>
          <PasswordField label={t.email.current} {...firstField} />
        </>
      ) : (
        <EmailField {...firstField} />
      )}
      <PasswordField
        autoComplete="new-password"
        error={tried && passwordError}
        hint={t.email.passwordHint}
        label={isLinked ? t.email.newPassword : t.email.password}
        onChange={(event) => setPassword(event.target.value)}
        value={password}
      />
      {save.error && !isAboutFirst && (
        <Banner title={errorText(save.error)} tone="error" />
      )}
      <div className="flex flex-wrap justify-end gap-2.5">
        <Button onClick={onClose} size="sm" variant="secondary">
          {t.cancel}
        </Button>
        <Button pending={save.isPending && t.sending} size="sm" type="submit">
          {isLinked ? t.email.save : t.email.add}
        </Button>
      </div>
    </form>
  )
}

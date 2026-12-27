import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Link2, Plus, Trash2 } from 'lucide-react'
import { type FormEvent, type ReactNode, useState } from 'react'

import { Button } from '../button'
import { cn } from '../cn'
import { Avatar, Verified } from '../data'
import { Confirm, Dialog, EmptyBox, toast } from '../feedback'
import { focusError, SelectField, TextField } from '../field'
import { PageTitle, SectionTitle } from '../layout'
import { BrandTile } from '../logos'
import {
  api,
  type Locale,
  type Me,
  type Provider,
  queries,
  queryClient,
  type RiotAccount,
  refresh,
  type SignIn,
  useMe,
} from './api'
import { EmailDialog } from './email-form'
import { useLanguage } from './language'
import { PROVIDERS, providerUrl } from './login'
import { Page } from './page'
import { RefreshButton } from './refresh'
import { AccountRow } from './riot-account'
import { LanguageOptions } from './shell'
import { useTitle } from './title'

/** `link` mène au run ou au défi qui retient le compte, s'il est sur ce site. */
export function AccountPage({
  link,
  children,
}: {
  link: (account: RiotAccount) => ReactNode
  /** Ce qu'un site ajoute sous les connexions. */
  children?: ReactNode
}) {
  const { t } = useLanguage()
  const me = useMe()
  useTitle(t.account.title)
  if (!me) {
    return null
  }
  return (
    <Page>
      <PageTitle>{t.account.title}</PageTitle>
      <div className="grid grid-cols-1 gap-11 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-20">
        <Profile me={me} />
        <div className="flex flex-col gap-10">
          <RiotAccounts link={link} />
          <SignIns me={me} />
          {children}
        </div>
      </div>
      <DeleteAccount />
    </Page>
  )
}

function Profile({ me }: { me: Me }) {
  const { t, setLocale, errorText } = useLanguage()
  const [displayName, setDisplayName] = useState(me.displayName)
  const [locale, setChosen] = useState<Locale>(me.locale)
  const [tried, setTried] = useState(false)
  const save = useMutation({
    mutationFn: () =>
      api<Me>('/me', 'PATCH', { displayName: displayName.trim(), locale }),
    onSuccess: () => {
      queryClient.setQueryData(queries.me.queryKey, {
        ...me,
        displayName: displayName.trim(),
        locale,
      })
      setLocale(locale)
      toast(t.account.saved)
    },
    onError: (error) => toast(errorText(error), 'error'),
  })
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTried(true)
    if (displayName.trim()) {
      save.mutate()
    } else {
      focusError(event.currentTarget)
    }
  }
  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={submit}>
      <SectionTitle>{t.account.profile}</SectionTitle>
      <Avatar name={me.displayName} size={72} url={me.avatarUrl} />
      <TextField
        error={tried && !displayName.trim() && t.account.nameError}
        hint={t.account.nameHint}
        label={t.account.name}
        maxLength={16}
        onChange={(event) => setDisplayName(event.target.value)}
        value={displayName}
      />
      <SelectField
        label={t.account.language}
        onChange={(event) => setChosen(event.target.value as Locale)}
        value={locale}
      >
        <LanguageOptions />
      </SelectField>
      <Button block pending={save.isPending && t.sending} type="submit">
        {t.account.save}
      </Button>
    </form>
  )
}

function RiotAccounts({ link }: { link: (account: RiotAccount) => ReactNode }) {
  const { t, errorText } = useLanguage()
  const { data } = useQuery(queries.accounts)
  const [chosen, setChosen] = useState<RiotAccount>()
  const remove = useMutation({
    mutationFn: (id: string) => api(`/riot/accounts/${id}`, 'DELETE'),
    onSuccess: () => refresh('riot', 'accounts'),
    onError: (error) => toast(errorText(error), 'error'),
  })
  const reread = useMutation({
    mutationFn: () => api('/riot/accounts/refresh', 'POST'),
    onError: (error) => toast(errorText(error), 'error'),
    // Même en panne : les autres comptes ont pu être lus.
    onSettled: () => refresh('riot', 'accounts'),
  })
  // Le bouton relit tous les comptes : il attend le premier qui peut l'être.
  const waits = data?.map(({ nextReadAt }) => nextReadAt ?? '').sort() ?? []
  const close = () => setChosen(undefined)
  const [engaged] = chosen
    ? [...chosen.activeRuns, ...chosen.activeChallenges]
    : []
  return (
    <section className="flex flex-col items-stretch gap-3.5">
      <SectionTitle>{t.account.riot}</SectionTitle>
      {data?.length === 0 && (
        <EmptyBox text={t.account.emptyText} title={t.account.empty}>
          <Button asChild className="mt-3">
            <Link search={{ retour: '/compte' }} to="/lier">
              <Link2 aria-hidden />
              {t.account.link}
            </Link>
          </Button>
        </EmptyBox>
      )}
      {data?.map((account) => (
        <AccountRow account={account} key={account.id}>
          <button
            aria-label={t.account.remove(
              `${account.gameName}#${account.tagLine}`,
            )}
            className="grid size-11 shrink-0 place-items-center border-0 bg-transparent text-ink hover:bg-raised"
            onClick={() => setChosen(account)}
            type="button"
          >
            <Trash2 aria-hidden size={20} />
          </button>
        </AccountRow>
      ))}
      {data && data.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild size="sm" variant="secondary">
            <Link search={{ retour: '/compte' }} to="/lier">
              <Plus aria-hidden />
              {t.account.add}
            </Link>
          </Button>
          <RefreshButton
            isReading={reread.isPending}
            nextReadAt={waits[0] || null}
            onClick={() => reread.mutate()}
          />
        </div>
      )}
      <Dialog
        close={t.close}
        onClose={close}
        open={Boolean(engaged)}
        title={t.account.engaged(chosen?.gameName ?? '')}
      >
        <p className="m-0 text-nav">
          {t.account.engagedText(engaged?.name ?? '')}
        </p>
        {chosen && link(chosen)}
      </Dialog>
      <Confirm
        cancel={t.cancel}
        confirm={t.account.removeShort}
        danger
        onClose={close}
        onConfirm={() => chosen && remove.mutate(chosen.id)}
        open={Boolean(chosen) && !engaged}
        text={t.account.removeText}
        title={`${t.account.remove(chosen ? `${chosen.gameName}#${chosen.tagLine}` : '')} ?`}
      />
    </section>
  )
}

function SignIns({ me }: { me: Me }) {
  const { t, errorText } = useLanguage()
  const { data } = useQuery(queries.providers)
  const unlink = useMutation({
    mutationFn: (signIn: SignIn) => api(`/me/providers/${signIn}`, 'DELETE'),
    onSuccess: () => refresh('me'),
    onError: (error) => toast(errorText(error), 'error'),
  })
  const [isOpen, setIsOpen] = useState(false)
  const shown = (Object.keys(PROVIDERS) as Provider[]).filter(
    (provider) =>
      data?.providers.includes(provider) || me.providers.includes(provider),
  )
  const disconnect = (signIn: SignIn) =>
    me.providers.length > 1 ? (
      <Button onClick={() => unlink.mutate(signIn)} size="sm" variant="ghost">
        {t.account.disconnect}
      </Button>
    ) : (
      <span className="text-muted text-xs">{t.account.only}</span>
    )
  return (
    <section className="flex flex-col gap-3.5">
      <SectionTitle>{t.account.signIns}</SectionTitle>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {shown.map((provider) => (
          <SignInRow
            isLinked={me.providers.includes(provider)}
            key={provider}
            icon={<BrandTile brand={provider} />}
            name={PROVIDERS[provider]}
          >
            {me.providers.includes(provider) ? (
              disconnect(provider)
            ) : (
              <Button asChild size="sm" variant="secondary">
                <a href={providerUrl(provider, { next: '/compte' })}>
                  {t.account.connect}
                </a>
              </Button>
            )}
          </SignInRow>
        ))}
        <SignInRow
          className="lg:col-span-2"
          isLinked={me.email !== null}
          icon={
            <span
              aria-hidden
              className="display grid size-[38px] shrink-0 place-items-center bg-ink text-[28px] text-ground leading-none"
            >
              @
            </span>
          }
          name={me.email ?? t.email.email}
        >
          <span
            className={cn(
              'flex items-center gap-3',
              me.email && 'max-sm:w-full max-sm:justify-end',
            )}
          >
            <Button
              onClick={() => setIsOpen(true)}
              size="sm"
              variant="secondary"
            >
              {me.email ? t.email.change : t.email.add}
            </Button>
            {me.email && disconnect('email')}
          </span>
        </SignInRow>
      </div>
      <EmailDialog
        isLinked={me.email !== null}
        onClose={() => setIsOpen(false)}
        open={isOpen}
      />
    </section>
  )
}

function SignInRow({
  icon,
  name,
  isLinked,
  className,
  children,
}: {
  icon: ReactNode
  name: string
  isLinked: boolean
  className?: string
  children: ReactNode
}) {
  const { t } = useLanguage()
  return (
    <div
      className={cn(
        'flex min-h-[66px] flex-wrap items-center gap-3 bg-surface px-3.5 py-2.5',
        className,
      )}
    >
      {icon}
      <span className="flex min-w-0 flex-1 basis-24 flex-col">
        <span className="wrap-anywhere font-bold text-nav">{name}</span>
        {isLinked ? (
          <Verified>{t.account.linked}</Verified>
        ) : (
          <span className="text-muted text-xs">{t.account.notLinked}</span>
        )}
      </span>
      {children}
    </div>
  )
}

function DeleteAccount() {
  const { t, errorText } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const [word, setWord] = useState('')
  const remove = useMutation({
    mutationFn: () => api('/me', 'DELETE'),
    onSuccess: () => location.assign('/'),
    onError: (error) => toast(errorText(error), 'error'),
  })
  return (
    <section className="flex flex-col items-start gap-3 border-line border-t-2 pt-7">
      <h2 className="display m-0 text-[28px] leading-7">{t.account.delete}</h2>
      <p className="m-0 text-muted text-nav">{t.account.deleteText}</p>
      <Button onClick={() => setIsOpen(true)} variant="outline">
        <Trash2 aria-hidden />
        {t.account.delete}
      </Button>
      <Dialog
        danger
        onClose={() => {
          setIsOpen(false)
          setWord('')
        }}
        open={isOpen}
        title={t.account.deleteAsk}
      >
        <p className="m-0 text-nav">{t.account.deleteWarning}</p>
        <TextField
          autoComplete="off"
          label={t.account.deleteLabel}
          onChange={(event) => setWord(event.target.value)}
          value={word}
        />
        <div className="flex justify-end gap-2.5">
          <Button
            onClick={() => setIsOpen(false)}
            size="sm"
            variant="secondary"
          >
            {t.cancel}
          </Button>
          <Button
            disabled={word.trim().toUpperCase() !== t.account.deleteWord}
            onClick={() => remove.mutate()}
            pending={remove.isPending && t.sending}
            size="sm"
            variant="danger"
          >
            {t.account.deleteAction}
          </Button>
        </div>
      </Dialog>
    </section>
  )
}

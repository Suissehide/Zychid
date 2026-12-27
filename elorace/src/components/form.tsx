import { useQuery } from '@tanstack/react-query'
import { Button } from '@zychid/ui/button'
import { Banner } from '@zychid/ui/feedback'
import {
  Checkbox,
  ChoiceCards,
  focusError,
  Radio,
  TextField,
} from '@zychid/ui/field'
import type { RiotAccount } from '@zychid/ui/site/api'
import { useRankName } from '@zychid/ui/site/riot-account'
import { Lock } from 'lucide-react'
import { type FormEvent, type ReactNode, useState } from 'react'

import {
  type GameId,
  type Plan,
  queries,
  type RankBy,
  type TeamsInput,
} from '../api'
import { useLanguage } from '../i18n'
import { gamesToCount } from '../teams'
import { GAMES } from './game-tag'
import { hasBadNames, startTeams, TeamsField } from './team-form'

const NAME_MAX = 32
const GAMES_MAX = 1000

/** Une date telle que l'attend le champ du navigateur, à l'heure locale. */
export const toField = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16)

const zone = () => {
  const name = Intl.DateTimeFormat().resolvedOptions().timeZone
  return (name.split('/').at(-1) ?? name).replaceAll('_', ' ')
}

/** Le rang de chaque compte dans le jeu du défi. */
function useRanks(game: GameId, accounts: RiotAccount[]) {
  const { t } = useLanguage()
  const rankName = useRankName()
  const isTft = game === 'tft'
  const { data } = useQuery({ ...queries.tftAccounts, enabled: isTft })
  const found = (id: string) => data?.find((one) => one.id === id)
  return {
    /** Pas de rang tant que Riot n'a pas répondu. */
    text: (account: RiotAccount) => {
      const rank = isTft ? found(account.id) : account
      if (!rank || (isTft && found(account.id)?.hasPlayed === null)) {
        return
      }
      if (isTft && found(account.id)?.hasPlayed === false) {
        return t.tft.neverPlayed
      }
      return [
        rankName(rank),
        ...(rank.leaguePoints === null ? [] : [t.lp(rank.leaguePoints)]),
      ].join(', ')
    },
    /** Aucun des comptes choisis n'a joué à ce jeu. */
    isNewcomer: (ids: string[]) =>
      isTft &&
      accounts.length > 0 &&
      ids.length > 0 &&
      ids.every((id) => found(id)?.hasPlayed === false),
  }
}

export function AccountChoice({
  game,
  accounts,
  value,
  onChange,
  error,
  isSingle = false,
}: {
  game: GameId
  accounts: RiotAccount[]
  /** En équipes, un joueur engage un seul compte. */
  isSingle?: boolean
  value: string[]
  onChange: (ids: string[]) => void
  error?: string | false
}) {
  const { t } = useLanguage()
  const ranks = useRanks(game, accounts)
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-1 p-0 font-bold text-sm">{t.form.accounts}</legend>
      {accounts.map((account) => {
        const common = {
          checked: value.includes(account.id),
          hint: ranks.text(account),
          label: `${account.gameName}#${account.tagLine}`,
        }
        return isSingle ? (
          <Radio
            {...common}
            key={account.id}
            name="compte"
            onChange={() => onChange([account.id])}
          />
        ) : (
          <Checkbox
            {...common}
            key={account.id}
            onChange={(event) =>
              onChange(
                event.target.checked
                  ? [...value, account.id]
                  : value.filter((id) => id !== account.id),
              )
            }
          />
        )
      })}
      {error ? (
        <span className="font-semibold text-loss text-xs" role="alert">
          {error}
        </span>
      ) : (
        accounts.length > 1 && (
          <span className="block text-muted text-xs">
            {isSingle ? t.teams.oneAccount : t.form.accountsHint}
          </span>
        )
      )}
      {ranks.isNewcomer(value) && (
        <div className="mt-3">
          <Banner title={t.tft.newcomer}>{t.tft.newcomerText}</Banner>
        </div>
      )}
    </fieldset>
  )
}

function Locked({ label, value }: { label: string; value: string }) {
  const { t } = useLanguage()
  return (
    <div className="flex flex-col gap-2">
      <span className="font-bold text-sm">{label}</span>
      <div className="flex items-center gap-3.5 border border-muted border-dashed px-4 py-3">
        <Lock aria-hidden size={20} />
        <span className="flex flex-col">
          <span className="font-bold">{value}</span>
          <span className="font-semibold text-muted text-xs">
            {t.form.locked}
          </span>
        </span>
      </div>
    </div>
  )
}

function useErrors({
  name,
  startsAt,
  endsAt,
  max,
}: {
  name: string
  startsAt: string
  endsAt: string
  max: number
}) {
  const { t } = useLanguage()
  const endError = () => {
    if (!endsAt) {
      return t.form.startError
    }
    // Deux dates locales de même forme se comparent comme du texte.
    if (startsAt && endsAt <= startsAt) {
      return t.form.endError
    }
    return new Date(endsAt).getTime() <= Date.now() && t.form.endPast
  }
  const isMaxValid = Number.isInteger(max) && max >= 1 && max <= GAMES_MAX
  return {
    name: !name.trim() && t.form.nameError,
    start: !startsAt && t.form.startError,
    end: endError(),
    max: !isMaxValid && t.form.maxError,
  }
}

function GameChoice({
  value,
  isLocked,
  onChange,
}: {
  value: GameId
  isLocked: boolean
  onChange: (value: GameId) => void
}) {
  const { t } = useLanguage()
  if (isLocked) {
    return <Locked label={t.form.game} value={GAMES[value]} />
  }
  return (
    <ChoiceCards<GameId | 'valorant'>
      legend={t.form.whichGame}
      name="jeu"
      onChange={(game) => game !== 'valorant' && onChange(game)}
      options={[
        { value: 'lol', title: 'League of Legends', text: t.form.lol },
        { value: 'tft', title: 'TFT', text: t.form.tft },
        {
          value: 'valorant',
          title: 'Valorant',
          text: t.form.valorant,
          closed: t.form.soon,
        },
      ]}
      value={value}
    />
  )
}

function ModeChoice({
  value,
  isLocked,
  isNew,
  tried,
  onChange,
}: {
  value: TeamsInput | null
  isLocked: boolean
  isNew: boolean
  tried: boolean
  onChange: (teams: TeamsInput | null) => void
}) {
  const { t } = useLanguage()
  // Repasser en solo ne fait pas perdre les noms déjà écrits.
  const [last, setLast] = useState(() => value ?? startTeams(t.teams.defaults))
  if (isLocked) {
    return (
      <Locked
        label={t.teams.mode}
        value={value ? t.teams.count(value.list.length) : t.teams.solo}
      />
    )
  }
  return (
    <>
      <ChoiceCards<'solo' | 'teams'>
        legend={t.teams.mode}
        name="mode"
        onChange={(mode) => onChange(mode === 'teams' ? last : null)}
        options={[
          { value: 'solo', title: t.teams.solo, text: t.teams.soloText },
          { value: 'teams', title: t.teams.teams, text: t.teams.teamsText },
        ]}
        value={value ? 'teams' : 'solo'}
      />
      {value && (
        <TeamsField
          isNew={isNew}
          onChange={(teams) => {
            setLast(teams)
            onChange(teams)
          }}
          tried={tried}
          value={value}
        />
      )}
    </>
  )
}

/** Parties à jouer avant d'entrer dans la moyenne, comme sur le serveur. */

function RankByChoice({
  game,
  maxGames,
  isTeamed,
  value,
  isLocked,
  onChange,
}: {
  game: GameId
  maxGames: number
  isTeamed: boolean
  value: RankBy
  isLocked: boolean
  onChange: (value: RankBy) => void
}) {
  const { t } = useLanguage()
  const { finalText, progressText, tie } = isTeamed ? t.teams : t.form
  return (
    <div className="flex flex-col gap-2">
      {isLocked ? (
        <Locked label={t.form.rankBy} value={t.form[value]} />
      ) : (
        <ChoiceCards
          legend={t.form.rankBy}
          name="classement"
          onChange={onChange}
          options={[
            { value: 'final', title: t.form.final, text: finalText },
            {
              value: 'progress',
              title: t.form.progress,
              text: progressText,
            },
          ]}
          value={value}
        />
      )}
      <span className="text-muted text-xs">
        {tie[game]}{' '}
        {isTeamed &&
          value === 'final' &&
          t.teams.counted(gamesToCount(maxGames))}
      </span>
    </div>
  )
}

/** Création et modification. Une fois lancé, le début et les règles se figent. */
export function ChallengeForm({
  initial,
  isStarted = false,
  accounts,
  submit,
  error,
  isPending,
  onMode,
  onSubmit,
}: {
  initial: Plan
  isStarted?: boolean
  accounts?: RiotAccount[]
  submit: ReactNode
  error: unknown
  isPending: boolean
  /** Le mode vient de changer : en équipes ou non. */
  onMode?: (isTeamed: boolean) => void
  onSubmit: (plan: Partial<Plan>, accountIds: string[]) => void
}) {
  const { t, errorText } = useLanguage()
  const [game, setGame] = useState<GameId>(initial.game)
  const [name, setName] = useState(initial.name)
  const [startsAt, setStartsAt] = useState(toField(new Date(initial.startsAt)))
  const [endsAt, setEndsAt] = useState(toField(new Date(initial.endsAt)))
  const [maxGames, setMaxGames] = useState(String(initial.maxGames))
  const [rankBy, setRankBy] = useState<RankBy>(initial.rankBy)
  const [visibility, setVisibility] = useState<'public' | 'private'>(
    initial.isPublic ? 'public' : 'private',
  )
  const [accountIds, setAccountIds] = useState(
    accounts?.slice(0, 1).map(({ id }) => id) ?? [],
  )
  const [teams, setTeams] = useState(initial.teams)
  const [tried, setTried] = useState(false)

  const max = Number(maxGames)
  const errors = useErrors({ name, startsAt, endsAt, max })
  const accountsError = accounts && accountIds.length === 0
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTried(true)
    const hasTeamsError = teams && hasBadNames(teams) && !isStarted
    if (hasTeamsError || accountsError || Object.values(errors).some(Boolean)) {
      focusError(event.currentTarget)
      return
    }
    onSubmit(
      {
        name: name.trim(),
        endsAt: new Date(endsAt).toISOString(),
        isPublic: visibility === 'public',
        ...(!isStarted && {
          game,
          startsAt: new Date(startsAt).toISOString(),
          maxGames: max,
          rankBy,
          teams,
        }),
      },
      // Le premier compte choisi, si le défi est passé en équipes ensuite.
      teams ? accountIds.slice(0, 1) : accountIds,
    )
  }
  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={send}>
      <GameChoice isLocked={isStarted} onChange={setGame} value={game} />
      <TextField
        error={tried && errors.name}
        hint={t.form.nameHint}
        label={t.form.name}
        maxLength={NAME_MAX}
        onChange={(event) => setName(event.target.value)}
        value={name}
      />
      <ModeChoice
        isLocked={isStarted}
        isNew={Boolean(accounts)}
        onChange={(next) => {
          setTeams(next)
          onMode?.(Boolean(next))
        }}
        tried={tried}
        value={teams}
      />
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            disabled={isStarted}
            error={tried && errors.start}
            label={t.form.start}
            onChange={(event) => setStartsAt(event.target.value)}
            type="datetime-local"
            value={startsAt}
          />
          <TextField
            error={errors.end}
            label={t.form.end}
            onChange={(event) => setEndsAt(event.target.value)}
            type="datetime-local"
            value={endsAt}
          />
        </div>
        <span className="text-muted text-xs">{t.form.zone(zone())}</span>
      </div>
      <TextField
        disabled={isStarted}
        error={tried && errors.max}
        hint={teams ? t.teams.maxHint : t.form.maxHint}
        inputMode="numeric"
        label={t.form.max}
        max={GAMES_MAX}
        min={1}
        onChange={(event) => setMaxGames(event.target.value)}
        type="number"
        value={maxGames}
      />
      {accounts && (
        <AccountChoice
          accounts={accounts}
          error={tried && accountsError && t.form.accountsError}
          game={game}
          isSingle={Boolean(teams)}
          onChange={setAccountIds}
          value={teams ? accountIds.slice(0, 1) : accountIds}
        />
      )}
      <RankByChoice
        game={game}
        isLocked={isStarted}
        isTeamed={Boolean(teams)}
        maxGames={max}
        onChange={setRankBy}
        value={rankBy}
      />
      <ChoiceCards
        legend={t.form.who}
        name="visibilite"
        onChange={setVisibility}
        options={[
          {
            value: 'public',
            title: t.form.public,
            text: t.form.publicText,
          },
          {
            value: 'private',
            title: t.form.private,
            text: t.form.privateText,
          },
        ]}
        value={visibility}
      />
      {Boolean(error) && <Banner title={errorText(error)} tone="error" />}
      <Button block pending={isPending && t.sending} type="submit">
        {submit}
      </Button>
    </form>
  )
}

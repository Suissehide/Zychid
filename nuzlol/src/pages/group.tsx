import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { Avatar, Tag } from '@zychid/ui/data'
import {
  Banner,
  Confirm,
  CopyField,
  EmptyBox,
  toast,
} from '@zychid/ui/feedback'
import { ChoiceCards, Switch, TextField } from '@zychid/ui/field'
import { PageTitle, SectionTitle } from '@zychid/ui/layout'
import { api, type Player, refresh, useMe } from '@zychid/ui/site/api'
import { useChampions } from '@zychid/ui/site/champions'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import { Dices, DoorOpen, RefreshCw, Trash2, Trophy, X } from 'lucide-react'
import { type FormEvent, useState } from 'react'

import { type Group, queries, type RunCard } from '../api'
import { Ranking } from '../components/runs'
import { aliveCount } from '../components/team'
import { useLanguage } from '../i18n'

export function GroupPage({ id }: { id: string }) {
  const { t } = useLanguage()
  const me = useMe()
  const { data: group, error } = useQuery(queries.group(id))
  useTitle(group?.name)
  if (error && !group) {
    return <Problem error={error} />
  }
  if (!group) {
    return <Loading />
  }
  return (
    <Page>
      <header className="flex items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-3">
          <PageTitle>{group.name}</PageTitle>
          <span className="font-semibold text-muted text-nav">
            {t.groups.count(group.runs.length)}{' '}
            {group.runs.length > 1 ? t.groups.rule : t.groups.opens}
          </span>
        </div>
        <Tag kind={group.isPrivate ? 'private' : 'public'}>
          {group.isPrivate ? t.status.private : t.status.public}
        </Tag>
      </header>
      {group.runs.length > 0 && (
        <Ranking
          mine={me?.id}
          runs={group.runs.map((run) => ({ ...run, alive: aliveCount(run) }))}
        />
      )}
      <Tie runs={group.runs} />
      <div className="grid grid-cols-1 gap-11 lg:grid-cols-2 xl:grid-cols-3 xl:gap-12">
        <Activity group={group} />
        {group.isMember && <Invite group={group} />}
        {(group.isOwner || group.draw.length > 0) && (
          <SharedStart group={group} />
        )}
        {group.isOwner && <Manage group={group} />}
        {group.isMember && !group.isOwner && me && (
          <Leave group={group} userId={me.id} />
        )}
      </div>
      {group.isOwner && <Delete group={group} />}
    </Page>
  )
}

/** Explique une égalité de victoires en tête du classement. */
function Tie({ runs }: { runs: RunCard[] }) {
  const { t } = useLanguage()
  const [first, second] = runs
  if (
    !(first && second) ||
    first.wins === 0 ||
    first.wins !== second.wins ||
    first.captures === second.captures
  ) {
    return null
  }
  return (
    <Banner
      title={t.groups.tie(first.player.displayName, second.player.displayName)}
    >
      {t.groups.tieText}
    </Banner>
  )
}

const TOLD = ['died', 'linked', 'left', 'captured'] as const

function Activity({ group }: { group: Group }) {
  const { t, ago } = useLanguage()
  const { name, tile } = useChampions()
  const lines = group.activity
    .flatMap((game) => {
      const isOver = game.events.some(({ type }) => type === 'over')
      const told = game.events.flatMap((event) => {
        const type = TOLD.find((one) => one === event.type)
        return type && event.championId !== undefined
          ? [{ type, championId: event.championId }]
          : []
      })
      const events =
        told.length > 0 || !game.win
          ? told
          : [{ type: 'win' as const, championId: game.championId }]
      return events.map(({ type, championId }) => ({
        key: `${game.runId}${game.matchId}${type}${championId}`,
        championId,
        endedAt: game.endedAt,
        text: t.groups.act[
          (type === 'died' || type === 'linked') && isOver ? 'over' : type
        ](game.player, name(championId)),
      }))
    })
    .slice(0, 6)
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{t.groups.activity}</SectionTitle>
      {lines.length === 0 ? (
        <EmptyBox text={t.groups.noActivityText} title={t.groups.noActivity} />
      ) : (
        <ul className="m-0 list-none p-0">
          {lines.map((line) => (
            <li
              className="flex items-center gap-3 border-line border-t-2 py-2.5"
              key={line.key}
            >
              <ChampionImage
                className="size-10 shrink-0"
                name={name(line.championId)}
                src={tile(line.championId)}
              />
              <span className="flex flex-col">
                <span className="font-semibold text-nav">{line.text}</span>
                <span className="text-muted text-xs">{ago(line.endedAt)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Invite({ group }: { group: Group }) {
  const { t, day, errorText } = useLanguage()
  const renew = useMutation({
    mutationFn: () => api(`/groups/${group.id}/invite`, 'POST'),
    onSuccess: () => {
      refresh('groups', group.id)
      toast(t.groups.renewed)
    },
    onError: (error) => toast(errorText(error), 'error'),
  })
  const { invite } = group
  const isExpired = !invite || new Date(invite.expiresAt) < new Date()
  return (
    <section className="flex flex-col items-stretch gap-4">
      <SectionTitle>{t.groups.invite}</SectionTitle>
      {group.runs.length < 2 && (
        <Banner title={t.groups.alone}>{t.groups.aloneText}</Banner>
      )}
      {invite && !isExpired ? (
        <div className="flex flex-col gap-1.5">
          <CopyField
            label={t.groups.inviteLink}
            labels={t.copy}
            value={`${location.origin}/i/${invite.code}`}
          />
          <span className="text-muted text-xs">
            {t.groups.until(day(invite.expiresAt))}
          </span>
        </div>
      ) : (
        <Banner title={t.groups.expired} tone="error" />
      )}
      {group.isOwner && (
        <Button
          className="self-start"
          onClick={() => renew.mutate()}
          pending={renew.isPending && t.sending}
          size="sm"
          variant={isExpired ? 'primary' : 'ghost'}
        >
          <RefreshCw aria-hidden />
          {t.groups.renew}
        </Button>
      )}
      {group.isOwner && !isExpired && (
        <span className="-mt-3 text-muted text-xs">{t.groups.renewText}</span>
      )}
    </section>
  )
}

/** Même départ pour tous : le tirage que prennent les prochains runs du groupe. */
function SharedStart({ group }: { group: Group }) {
  const { t, errorText } = useLanguage()
  const { name, tile } = useChampions()
  const isShared = group.draw.length > 0
  const change = useMutation({
    mutationFn: (value: boolean) =>
      api(`/groups/${group.id}`, 'PATCH', { isShared: value }),
    onSuccess: (_, value) => {
      refresh('groups')
      toast(value ? t.groups.drawn : t.groups.undrawn)
    },
    onError: (error) => toast(errorText(error), 'error'),
  })
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{t.groups.shared}</SectionTitle>
      {group.isOwner && (
        <Switch
          checked={isShared}
          disabled={change.isPending}
          hint={t.groups.sharedHint}
          label={t.groups.sharedLabel}
          onClick={() => change.mutate(!isShared)}
        />
      )}
      {isShared && (
        <>
          <ul className="m-0 grid list-none grid-cols-5 gap-2 p-0">
            {group.draw.map((championId) => (
              <li className="flex min-w-0 flex-col gap-1" key={championId}>
                <ChampionImage
                  className="aspect-square w-full"
                  name={name(championId)}
                  src={tile(championId)}
                />
                <span className="truncate font-bold text-xs">
                  {name(championId)}
                </span>
              </li>
            ))}
          </ul>
          <span className="text-muted text-sm">{t.groups.sharedText}</span>
        </>
      )}
      {isShared && group.isOwner && (
        <Button
          className="self-start"
          onClick={() => change.mutate(true)}
          pending={change.isPending && t.sending}
          size="sm"
          variant="secondary"
        >
          <Dices aria-hidden />
          {t.groups.redraw}
        </Button>
      )}
    </section>
  )
}

function Manage({ group }: { group: Group }) {
  const { t, errorText } = useLanguage()
  const [name, setName] = useState(group.name)
  const [chosen, setChosen] = useState<Player>()
  const options = {
    onSuccess: () => refresh('groups'),
    onError: (error: Error) => toast(errorText(error), 'error'),
  }
  const update = useMutation({
    mutationFn: (body: { name?: string; isPrivate?: boolean }) =>
      api(`/groups/${group.id}`, 'PATCH', body),
    ...options,
  })
  const remove = useMutation({
    mutationFn: (userId: string) =>
      api(`/groups/${group.id}/members/${userId}`, 'DELETE'),
    ...options,
  })
  const rename = (event: FormEvent) => {
    event.preventDefault()
    if (name.trim()) {
      update.mutate(
        { name: name.trim() },
        { onSuccess: () => toast(t.groups.renamed) },
      )
    }
  }
  const others = group.members.filter(({ id }) => id !== group.owner.id)
  return (
    <section className="flex flex-col gap-5">
      <SectionTitle>{t.groups.manage}</SectionTitle>
      <form
        className="grid grid-cols-[1fr_auto] items-end gap-2.5"
        onSubmit={rename}
      >
        <TextField
          label={t.groups.name}
          maxLength={32}
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
        <Button
          disabled={!name.trim() || name.trim() === group.name}
          type="submit"
          variant="secondary"
        >
          {t.groups.rename}
        </Button>
      </form>
      <ChoiceCards
        legend={t.groups.visibility}
        name="visibility"
        onChange={(value) =>
          update.mutate(
            { isPrivate: value === 'private' },
            { onSuccess: () => toast(t.groups.visibilitySaved) },
          )
        }
        options={[
          {
            value: 'public',
            title: t.status.public,
            text: t.groups.publicText,
          },
          {
            value: 'private',
            title: t.status.private,
            text: t.groups.privateText,
          },
        ]}
        value={group.isPrivate ? 'private' : 'public'}
      />
      {others.length > 0 && (
        <div>
          <h3 className="m-0 mb-1.5 font-bold text-sm">{t.groups.players}</h3>
          <ul className="m-0 list-none p-0">
            {others.map((player) => (
              <li
                className="flex items-center gap-3 border-line border-t-2 py-1.5"
                key={player.id}
              >
                <Avatar
                  name={player.displayName}
                  size={36}
                  url={player.avatarUrl}
                />
                <span className="flex-1 font-semibold text-nav">
                  {player.displayName}
                </span>
                <Button
                  aria-label={t.groups.removeAsk(player.displayName)}
                  onClick={() => setChosen(player)}
                  size="sm"
                  variant="ghost"
                >
                  <X aria-hidden />
                  {t.groups.remove}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Confirm
        cancel={t.cancel}
        confirm={t.groups.remove}
        danger
        onClose={() => setChosen(undefined)}
        onConfirm={() => chosen && remove.mutate(chosen.id)}
        open={Boolean(chosen)}
        text={t.groups.removeText}
        title={t.groups.removeAsk(chosen?.displayName ?? '')}
      />
    </section>
  )
}

function Leave({ group, userId }: { group: Group; userId: string }) {
  const { t, errorText } = useLanguage()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const leave = useMutation({
    mutationFn: () => api(`/groups/${group.id}/members/${userId}`, 'DELETE'),
    onSuccess: async () => {
      await navigate({ to: '/groupes' })
      refresh('groups')
    },
    onError: (error) => toast(errorText(error), 'error'),
  })
  return (
    <section className="flex flex-col items-start gap-4">
      <span className="inline-flex items-center gap-2 font-semibold text-muted text-nav">
        <Trophy aria-hidden size={18} />
        {t.groups.organizer(group.owner.displayName)}
      </span>
      <Button onClick={() => setIsOpen(true)} size="sm" variant="outline">
        <DoorOpen aria-hidden />
        {t.groups.leave}
      </Button>
      <Confirm
        cancel={t.cancel}
        confirm={t.groups.leaveAction}
        danger
        onClose={() => setIsOpen(false)}
        onConfirm={() => leave.mutate()}
        open={isOpen}
        text={t.groups.leaveText}
        title={t.groups.leaveAsk}
      />
    </section>
  )
}

function Delete({ group }: { group: Group }) {
  const { t, errorText } = useLanguage()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const count = group.members.length
  const remove = useMutation({
    mutationFn: () => api(`/groups/${group.id}`, 'DELETE'),
    onSuccess: async () => {
      await navigate({ to: '/groupes' })
      refresh('groups')
      refresh('runs')
      toast(t.groups.deleted)
    },
    onError: (error) => toast(errorText(error), 'error'),
  })
  return (
    <section className="flex flex-col items-start gap-3 border-line border-t-2 pt-7">
      <h2 className="display m-0 text-[28px] leading-7">{t.groups.delete}</h2>
      <p className="m-0 text-muted text-nav">{t.groups.deleteText(count)}</p>
      <Button
        onClick={() => setIsOpen(true)}
        pending={remove.isPending && t.sending}
        variant="outline"
      >
        <Trash2 aria-hidden />
        {t.groups.delete}
      </Button>
      <Confirm
        cancel={t.cancel}
        confirm={t.groups.deleteAction}
        danger
        onClose={() => setIsOpen(false)}
        onConfirm={() => remove.mutate()}
        open={isOpen}
        text={t.groups.deleteWarning(group.name, count)}
        title={t.groups.deleteAsk}
      />
    </section>
  )
}

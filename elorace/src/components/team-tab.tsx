import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { Versus } from '@zychid/ui/champion'
import { cn } from '@zychid/ui/cn'
import { Note } from '@zychid/ui/data'
import { Banner } from '@zychid/ui/feedback'
import { useMe } from '@zychid/ui/site/api'
import { useRankName } from '@zychid/ui/site/riot-account'
import { Crown, Trophy, Users } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import type { Challenge, Racer, Row } from '../api'
import { mineOf, statusOf, tie, winrate } from '../challenge'
import { gamesToCount, type Squad, squadsOf, teamScore } from '../teams'
import { useTeamScore } from './duel'
import { useFaces } from './faces'
import { useLists } from './lists'
import { type Line, placementsLeft, Ranking, signed } from './ranking'
import { EmblemTile, MineTag, Toggle } from './team'
import { TeamRanking, waitingOf } from './team-ranking'

/** Au-delà, les places s'écrivent en chiffres. */
const SLOT_BARS = 5

/** Le classement des équipes, ou celui des joueurs. */
export function TeamView({
  challenge,
  lines,
  isFresh,
}: {
  challenge: Challenge
  lines: Line[]
  isFresh: boolean
}) {
  const { t } = useLists()
  const me = useMe()
  const [view, setView] = useState<'teams' | 'players'>('teams')
  const { id, game, maxGames, rankBy, teams } = challenge
  const players: Racer[] = challenge.players
  const squads = squadsOf(teams, players)
  const isDone = statusOf(challenge) === 'done'
  return (
    <>
      <div className="flex flex-col gap-x-20 gap-y-4 pb-3 lg:flex-row lg:items-center">
        <Toggle
          label={t.teams.view}
          onChange={setView}
          options={[
            ['teams', t.teams.title],
            ['players', t.teams.players],
          ]}
          value={view}
        />
        {!isFresh && <CrownRemark players={players} squads={squads} />}
      </div>
      {view === 'teams' ? (
        <>
          <TeamRanking
            challengeId={id}
            isDone={isDone}
            maxGames={maxGames}
            meId={me?.id}
            mine={mineOf(players, me?.id)?.teamId}
            openId={isDone ? squads[0]?.id : undefined}
            rankBy={rankBy}
            squads={squads}
          />
          {!isFresh && <TeamRemarks challenge={challenge} squads={squads} />}
        </>
      ) : (
        <Ranking
          challengeId={id}
          game={game}
          isDone={isDone}
          maxGames={maxGames}
          meId={me?.id}
          rows={lines}
          teams={teams}
        />
      )}
    </>
  )
}

/** Le premier des joueurs n'est pas toujours dans la première équipe. */
function CrownRemark({
  players,
  squads,
}: {
  players: Racer[]
  squads: Squad<Racer>[]
}) {
  const { t, list } = useLists()
  const first = players.find(({ place }) => place === 1)
  const squad = squads.find(({ id }) => id === first?.teamId)
  if (!(first && squad) || squad.place === 1) {
    return null
  }
  const waiting = waitingOf(squad)
  const { displayName } = first
  const text = () => {
    if (waiting.length !== 1) {
      return squad.place === null
        ? null
        : t.teams.crown(displayName, squad.name, t.place(squad.place))
    }
    return squad.place === null
      ? t.teams.crownOut(displayName, list(waiting), squad.name)
      : t.teams.crownBecause(
          displayName,
          list(waiting),
          squad.name,
          t.place(squad.place),
        )
  }
  const sentence = text()
  return (
    sentence && (
      <p className="m-0 flex items-start gap-3 font-medium">
        <Crown aria-hidden className="mt-0.5 shrink-0 text-muted" size={22} />
        {sentence}
      </p>
    )
  )
}

/** Sous le tableau : qui manque dans une moyenne, et ce qui départage. */
function TeamRemarks({
  challenge,
  squads,
}: {
  challenge: Challenge
  squads: Squad<Racer>[]
}) {
  const { t, percent, decimal } = useLists()
  const { rankBy, maxGames, game } = challenge
  const isWaiting = rankBy === 'final' && statusOf(challenge) !== 'done'
  const breaker = (squad: Squad) =>
    game === 'tft' ? decimal(squad.average ?? 0) : percent(winrate(squad))
  return (
    <>
      {isWaiting && (
        <div className="flex max-w-[760px] flex-col gap-2 text-muted text-nav">
          {squads.map((squad) => {
            const [player, ...others] = waitingOf(squad)
            return (
              player &&
              others.length === 0 && (
                <p className="m-0" key={squad.id}>
                  {t.teams.waiting(
                    squad.name,
                    player.displayName,
                    placementsLeft(player.games.length),
                  )}
                </p>
              )
            )
          })}
          <p className="m-0">{t.teams.countRule(gamesToCount(maxGames))}</p>
        </div>
      )}
      {tie(squads, (squad) => teamScore(squad, rankBy)).map(
        ({ first, second, isPerfect }) => (
          <Banner
            key={second.id}
            title={
              rankBy === 'final'
                ? t.teams.tieRank
                : t.teams.tieLp(signed(first.total))
            }
          >
            {isPerfect
              ? t.teams.tiePerfect(first.name, second.name)
              : (game === 'tft' ? t.teams.tieTft : t.teams.tieBroken)(
                  first.name,
                  breaker(first),
                  second.name,
                  breaker(second),
                )}
          </Banner>
        ),
      )}
    </>
  )
}

/** L'équipe gagnante ; `none` si personne n'est classé. */
export function TeamWinner({
  challenge,
  again,
  none,
}: {
  challenge: Challenge
  again: ReactNode
  none: ReactNode
}) {
  const { t } = useLists()
  const score = useTeamScore()
  const players: Racer[] = challenge.players
  const faces = useFaces(challenge.game === 'tft')
  const winners = squadsOf(challenge.teams, players).filter(
    ({ place }) => place === 1,
  )
  const [first] = winners
  if (!first) {
    return none
  }
  const face = first.members.find(({ champion, unit }) => champion || unit)
  const name = winners.map((one) => one.name).join(' + ')
  return (
    <Versus
      className="items-start"
      height={420}
      {...(face && faces.art(face))}
      imageHeight={210}
      tone="primary"
      width="52%"
    >
      <Note className="font-bold text-lead" icon={Trophy} size={22}>
        {t.teams.winning(score(first, challenge.rankBy))}
      </Note>
      <h2 className="display m-0 mt-2 flex items-center gap-4 break-words text-[clamp(44px,5.6cqw,92px)] leading-[0.94] lg:mt-5 lg:gap-6">
        {winners.length === 1 && (
          <EmblemTile
            className="max-lg:size-12!"
            emblem={first.emblem}
            size={80}
            tone="flat"
          />
        )}
        {name}
      </h2>
      {winners.length === 1 && <BestPart squad={first} />}
      {again}
    </Versus>
  )
}

/** Celui qui a le plus apporté, et celui qui a fait le café. */
function BestPart({ squad: { members } }: { squad: Squad }) {
  const { t } = useLists()
  const [best] = members
  const last = members.at(-1)
  if (!best?.gain || best.gain <= 0) {
    return null
  }
  // Moins du tiers du meilleur : il a surtout fait le café.
  const isCoffee = last && last !== best && (last.gain ?? 0) * 3 < best.gain
  const lp = signed(best.gain)
  return (
    <p className="m-0 mt-3 text-lead">
      <span className="font-bold">{t.teams.best}</span>
      <br />
      {isCoffee
        ? t.teams.bestCoffee(best.displayName, lp, last.displayName)
        : t.teams.bestText(best.displayName, lp)}
    </p>
  )
}

/** Avant le début : qui est où, et les places qui restent. */
export function TeamSlots({ challenge }: { challenge: Challenge }) {
  const { t, list } = useLists()
  const me = useMe()
  const rankName = useRankName()
  const players: Row[] = challenge.players
  const size = challenge.teamSize ?? 0
  const mine = mineOf(players, me?.id)?.teamId
  const squads = squadsOf(
    [...challenge.teams].sort((a, b) => a.order - b.order),
    players,
  )
  const alone = players.filter(({ teamId }) => !teamId)
  return (
    <section className="flex flex-col gap-3 max-lg:order-last">
      <h2 className="m-0 font-bold text-lead">
        {t.teams.entered(players.length, size * squads.length)}
      </h2>
      <ul className="m-0 list-none p-0">
        {squads.map(({ id, name, emblem, members }) => (
          <li
            className="flex min-h-[72px] items-center gap-3 border-line border-t-2 py-2"
            key={id}
          >
            <EmblemTile
              emblem={emblem}
              size={48}
              tone={id === mine ? 'mine' : 'plain'}
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-3">
                <span className="display truncate text-[28px] leading-[32px] lg:text-[34px] lg:leading-[38px]">
                  {name}
                </span>
                {id === mine && (
                  <span className="max-lg:hidden">
                    <MineTag />
                  </span>
                )}
              </span>
              <span className="font-semibold text-muted text-nav">
                {members.length
                  ? members
                      .map(({ displayName, rank }) =>
                        rank
                          ? `${displayName} (${rankName(rank)})`
                          : displayName,
                      )
                      .join(', ')
                  : t.teams.empty}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-0.5">
              <span className="sr-only">
                {members.length}/{size}
              </span>
              {size > SLOT_BARS ? (
                <span aria-hidden className="num text-[22px]">
                  {members.length}/{size}
                </span>
              ) : (
                Array.from({ length: size }, (_, index) => index).map(
                  (slot) => (
                    <span
                      aria-hidden
                      className={cn(
                        'h-3 w-[29px]',
                        slot < members.length ? 'bg-ink' : 'bg-raised',
                      )}
                      key={slot}
                    />
                  ),
                )
              )}
            </span>
          </li>
        ))}
      </ul>
      {alone.length > 0 && (
        <Banner
          title={t.teams.alone(list(alone), alone.length > 1)}
          tone="alert"
        >
          {t.teams.aloneText}
        </Banner>
      )}
      {challenge.isOwner && (
        <Button asChild className="lg:self-start" variant="secondary">
          <Link
            params={{ challengeId: challenge.id }}
            to="/defis/$challengeId/gerer"
          >
            <Users aria-hidden />
            {t.teams.manage}
          </Link>
        </Button>
      )}
    </section>
  )
}

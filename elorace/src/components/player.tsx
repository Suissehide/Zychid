import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { KeyFigure, RankCrest } from '@zychid/ui/data'
import { Banner, EmptyBox } from '@zychid/ui/feedback'
import { SectionTitle } from '@zychid/ui/layout'
import { afterExit } from '@zychid/ui/motion'
import { useMe } from '@zychid/ui/site/api'
import { useChampions } from '@zychid/ui/site/champions'
import { AccountRow, useRankName } from '@zychid/ui/site/riot-account'
import { X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'

import type {
  Challenge,
  LolGame,
  Played,
  Racer,
  Reading,
  Row,
  TftGame,
} from '../api'
import { mineOf, nameOf, picks, winrate } from '../challenge'
import { useLanguage } from '../i18n'
import { shareOf, squadsOf } from '../teams'
import { newSetAt, traitsOf, unitsOf } from '../tft'
import { RankCurve } from './curve'
import { GameRow } from './games'
import { useLists } from './lists'
import { LiveCard } from './live'
import {
  Alias,
  MeTag,
  Portrait,
  ProfileButton,
  placementsLeft,
  signed,
} from './ranking'
import { EmblemTile, Shares, spanOf } from './team'
import { PlaceTile, Spread, TftGameRow, UsedList } from './tft'
import { useDates } from './time'

const FIRST_GAMES = 3
const CELLS = 10
const PLACEMENTS = 5
const USED = 3

export function PlayerPanel({
  challenge,
  player,
  isMe,
  onClose,
}: {
  challenge: Challenge
  player: Racer<LolGame> | Racer<TftGame>
  isMe: boolean
  onClose: () => void
}) {
  const { t, decimal, percent } = useLanguage()
  const ref = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const shown = useRef(player.id)
  useEffect(() => {
    ref.current?.showModal()
    // D'un compte à l'autre, le panneau reste ouvert et reprend du haut.
    if (shown.current !== player.id) {
      shown.current = player.id
      ref.current?.scrollTo(0, 0)
      closeButton.current?.focus()
    }
  }, [player.id])
  const leave = () => {
    const dialog = ref.current
    if (dialog) {
      afterExit(dialog, () => {
        // Entre-temps, une autre fiche ou une autre page a pu s'ouvrir.
        if (dialog.isConnected && !dialog.open) {
          onClose()
        }
      })
    }
  }
  const { rank, start, best, gain, average } = player
  const games: Played[] = player.games
  const isTft = challenge.game === 'tft'
  const rows: Row[] = challenge.players
  const lines = rows.filter(({ userId }) => userId === player.userId)
  const cut = useSetCut(challenge)
  const place = player.place === null ? null : t.place(player.place)
  const where = () => {
    if (!place) {
      return t.unplaced
    }
    return games.length
      ? t.player.of(place, challenge.players.length)
      : t.player.atStart(place)
  }
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Échap ferme déjà la fenêtre.
    <dialog
      aria-label={nameOf(player)}
      className="panel drawer overflow-y-auto border-0 bg-surface p-0 text-ink backdrop:bg-ground/80"
      onClick={(event) => {
        if (event.target === ref.current) {
          ref.current?.close()
        }
      }}
      onClose={leave}
      ref={ref}
    >
      <div
        className="flex flex-col gap-8 px-5 py-6 lg:px-10 lg:py-7"
        key={player.id}
      >
        <header className="flex items-center gap-4">
          <Portrait row={player} size={64} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="flex items-center gap-3.5">
              <h2 className="display m-0 min-w-0 text-[44px] leading-[46px] lg:text-[54px] lg:leading-[56px]">
                {player.displayName}
              </h2>
              {isMe && <MeTag />}
            </span>
            <Alias className="text-sm" row={player} />
            <span className="font-semibold text-muted text-nav">{where()}</span>
          </div>
          <button
            aria-label={t.player.close}
            className="-mr-2.5 grid size-11 shrink-0 place-items-center self-start border-0 bg-transparent text-ink hover:bg-raised"
            onClick={() => ref.current?.close()}
            ref={closeButton}
            type="button"
          >
            <X aria-hidden size={24} />
          </button>
        </header>

        <div className="grid grid-cols-3 gap-3">
          <RankBox label={t.player.now} rank={rank} />
          <RankBox label={t.player.start} rank={start} />
          <RankBox label={t.player.best} rank={best} />
        </div>
        <ProfileButton game={challenge.game} row={player} />
        <LiveCard row={player} />
        <div className="flex justify-between gap-4">
          <KeyFigure
            label={t.table.gamesOf(challenge.maxGames)}
            size="sm"
            value={games.length}
          />
          {isTft ? (
            <>
              <KeyFigure
                label={
                  games.length
                    ? t.tft.rateOf(percent(winrate(player)))
                    : t.tft.topsOf
                }
                size="sm"
                value={player.wins}
              />
              <KeyFigure
                label={t.tft.averageOf}
                size="sm"
                value={average === null ? '–' : decimal(average)}
              />
            </>
          ) : (
            <>
              <KeyFigure
                label={t.table.recordOf}
                size="sm"
                value={`${player.wins} / ${player.losses}`}
              />
              <KeyFigure
                label={t.player.gained}
                size="sm"
                value={gain === null ? '–' : signed(gain)}
              />
            </>
          )}
        </div>
        {!rank && games.length > 0 && (
          <Banner
            title={t.player.placements(Math.min(games.length, PLACEMENTS - 1))}
          >
            {t.player.placementsText(placementsLeft(games.length))}
          </Banner>
        )}

        <HisTeam challenge={challenge} player={player} />
        <Block title={t.player.curve}>
          {games.length > 0 && player.curve.length > 0 ? (
            <RankCurve
              cut={cut}
              from={new Date(challenge.startsAt).getTime()}
              meId={player.id}
              players={[player]}
              to={new Date(challenge.endsAt).getTime()}
            />
          ) : (
            <EmptyBox
              text={isMe ? t.player.noCurveMine : t.player.noCurveText}
              title={t.player.noCurve}
            />
          )}
        </Block>
        {challenge.game === 'tft' ? (
          <TftDetails
            player={challenge.players.find(({ id }) => id === player.id)}
          />
        ) : (
          <LolDetails
            isMe={isMe}
            player={challenge.players.find(({ id }) => id === player.id)}
          />
        )}
        <Block title={t.player.accounts(lines.length)}>
          {lines.map(
            ({ id, account, rank: reached }) =>
              account && (
                <AccountRow account={{ ...account, ...reached }} key={id}>
                  {id !== player.id && (
                    <Button asChild size="sm" variant="ghost">
                      <Link
                        from="/defis/$challengeId"
                        resetScroll={false}
                        search={(old) => ({ ...old, joueur: id })}
                        to="."
                      >
                        {t.player.see}
                      </Link>
                    </Button>
                  )}
                </AccountRow>
              ),
          )}
        </Block>
      </div>
    </dialog>
  )
}

/** Son équipe, et la part des LP qu'il lui rapporte. */
function HisTeam({
  challenge,
  player,
}: {
  challenge: Challenge
  player: Racer<LolGame> | Racer<TftGame>
}) {
  const { t, percent, list } = useLists()
  const me = useMe()
  const rows: Row[] = challenge.players
  const squads = squadsOf(challenge.teams, rows)
  const squad = squads.find(({ id }) => id === player.teamId)
  if (!squad) {
    return null
  }
  const { members, place, name, emblem, id } = squad
  const mates = members.filter((one) => one.id !== player.id)
  return (
    <Block title={t.teams.his}>
      <div className="flex flex-col gap-4 bg-ground p-3.5">
        <div className="flex items-center gap-3">
          <EmblemTile
            emblem={emblem}
            tone={mineOf(rows, me?.id)?.teamId === id ? 'mine' : 'plain'}
          />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-bold text-base">{name}</span>
            <span className="font-semibold text-muted text-sm">
              {t.teams.hisText(
                list(mates),
                place === null ? t.unplaced : t.place(place),
                squads.length,
              )}
            </span>
          </span>
          <span className="flex shrink-0 flex-col items-end">
            <span className="num text-[30px] leading-8">
              {percent(shareOf(player, members))}
            </span>
            <span className="font-semibold text-muted text-sm">
              {t.teams.ofTotal}
            </span>
          </span>
        </div>
        <Shares members={members} span={spanOf([squad])} />
      </div>
    </Block>
  )
}

function LolDetails({
  player,
  isMe,
}: {
  player?: Racer<LolGame>
  isMe: boolean
}) {
  const { t } = useLanguage()
  return (
    player && (
      <>
        <Block title={t.player.champions}>
          <Champions isMe={isMe} player={player} />
        </Block>
        {player.games.length > 0 && (
          <Block title={t.player.games}>
            <Games
              games={player.games}
              row={(game) => <GameRow game={game} key={game.matchId} />}
            />
          </Block>
        )}
      </>
    )
  )
}

function TftDetails({ player }: { player?: Racer<TftGame> }) {
  const { t } = useLanguage()
  if (!player?.games.length) {
    return null
  }
  const { games } = player
  return (
    <>
      <Block title={t.tft.places}>
        <Spread games={games} />
      </Block>
      <Block title={t.tft.traitsPlayed}>
        <UsedList
          items={traitsOf(games).slice(0, USED)}
          kind="trait"
          note={t.tft.lowest}
        />
      </Block>
      <Block title={t.tft.unitsPlayed}>
        <UsedList
          items={unitsOf(games).slice(0, USED)}
          kind="unit"
          note={t.tft.lowest}
        />
      </Block>
      <Block title={t.player.games}>
        {games.length >= CELLS && (
          <div className="flex flex-col gap-2">
            <span className="font-semibold text-muted text-sm">
              {t.tft.lastTen}
            </span>
            <span className="flex gap-1">
              {games
                .slice(-CELLS)
                .reverse()
                .map(({ matchId, placement }) => (
                  <PlaceTile isSmall key={matchId} place={placement} />
                ))}
            </span>
          </div>
        )}
        <Games
          games={games}
          row={(game) => <TftGameRow game={game} key={game.matchId} />}
        />
      </Block>
    </>
  )
}

/** Où couper les courbes quand un set est sorti pendant le défi. */
export function useSetCut(challenge: Challenge) {
  const { t } = useLanguage()
  const { day } = useDates()
  const at = challenge.game === 'tft' ? newSetAt(challenge.players) : undefined
  return at === undefined ? undefined : { at, label: t.tft.newSetMark(day(at)) }
}

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-3.5">
    <SectionTitle>{title}</SectionTitle>
    {children}
  </section>
)

function RankBox({ label, rank }: { label: string; rank: Reading | null }) {
  const { t } = useLanguage()
  const rankName = useRankName()
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="font-semibold text-muted text-sm">{label}</span>
      <span className="flex items-center gap-2 lg:gap-3">
        <RankCrest tier={rank?.tier ?? null} />
        <span className="flex min-w-0 flex-col">
          <span className="num whitespace-normal text-[20px] leading-[22px] lg:text-[24px] lg:leading-[26px]">
            {rank ? rankName(rank) : t.account.unranked}
          </span>
          {rank && (
            <span className="font-semibold text-muted text-sm">
              {t.lp(rank.leaguePoints ?? 0)}
            </span>
          )}
        </span>
      </span>
    </div>
  )
}

function Champions({
  player,
  isMe,
}: {
  player: Racer<LolGame>
  isMe: boolean
}) {
  const { t, percent } = useLanguage()
  const { name, tile } = useChampions()
  if (player.games.length === 0) {
    return (
      <div className="flex items-center gap-2">
        {['a', 'b', 'c'].map((slot) => (
          <span
            aria-hidden
            className="grid size-14 shrink-0 place-items-center border-2 border-muted border-dashed font-bold text-muted"
            key={slot}
          >
            ?
          </span>
        ))}
        <span className="font-semibold text-muted text-sm">
          {isMe ? t.player.noChampionsMine : t.player.noChampions}
        </span>
      </div>
    )
  }
  return (
    <>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {picks(player.games, CELLS).map(({ championId, games, wins }) => {
          const share = wins / games
          return (
            <li className="flex items-center gap-3" key={championId}>
              <ChampionImage
                className="size-12 shrink-0"
                name={name(championId)}
                src={tile(championId)}
              />
              <span className="flex w-24 shrink-0 flex-col">
                <span className="truncate font-bold text-nav">
                  {name(championId)}
                </span>
                <span className="font-semibold text-muted text-xs">
                  {t.games(games)}
                </span>
              </span>
              <span aria-hidden className="flex flex-1 gap-[3px]">
                {Array.from({ length: CELLS }, (_, index) => index).map(
                  (index) => (
                    <span
                      className={`h-2.5 flex-1 ${index < Math.round(share * CELLS) ? 'bg-win' : 'bg-line'}`}
                      key={index}
                    />
                  ),
                )}
              </span>
              <span className="num w-14 text-right text-[24px] leading-[26px]">
                {percent(share)}
              </span>
            </li>
          )
        })}
      </ul>
      <span className="font-semibold text-muted text-xs">
        {t.player.winrate}
      </span>
    </>
  )
}

function Games<G>({ games, row }: { games: G[]; row: (game: G) => ReactNode }) {
  const { t } = useLanguage()
  const [all, setAll] = useState(false)
  const latest = [...games].reverse()
  return (
    <>
      <ul className="m-0 list-none p-0">
        {(all ? latest : latest.slice(0, FIRST_GAMES)).map(row)}
      </ul>
      {!all && games.length > FIRST_GAMES && (
        <Button onClick={() => setAll(true)} variant="secondary">
          {t.player.allGames(games.length)}
        </Button>
      )}
    </>
  )
}

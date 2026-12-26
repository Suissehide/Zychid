import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { ChampionImage } from '@zychid/ui/champion'
import { KeyFigure } from '@zychid/ui/data'
import { Banner, EmptyBox } from '@zychid/ui/feedback'
import { SectionTitle } from '@zychid/ui/layout'
import { useChampions } from '@zychid/ui/site/champions'
import { AccountRow, useRankName } from '@zychid/ui/site/riot-account'
import { X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'

import type { Challenge, Racer, Reading } from '../api'
import { nameOf, picks } from '../challenge'
import { useLanguage } from '../i18n'
import { RankCurve } from './curve'
import { GameRow } from './games'
import {
  Alias,
  Crest,
  MeTag,
  Portrait,
  placementsLeft,
  signed,
} from './ranking'

const FIRST_GAMES = 3
const CELLS = 10
const PLACEMENTS = 5

export function PlayerPanel({
  challenge,
  player,
  isMe,
  onClose,
}: {
  challenge: Challenge
  player: Racer
  isMe: boolean
  onClose: () => void
}) {
  const { t } = useLanguage()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  const { games, rank, start, best, gain } = player
  const lines = challenge.players.filter(
    ({ userId }) => userId === player.userId,
  )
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
      className="panel overflow-y-auto border-0 bg-surface p-0 text-ink backdrop:bg-ground/80"
      onClick={(event) => {
        if (event.target === ref.current) {
          onClose()
        }
      }}
      onClose={onClose}
      ref={ref}
    >
      <div className="flex flex-col gap-8 px-5 py-6 lg:px-10 lg:py-7">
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
            onClick={onClose}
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
        <div className="flex justify-between gap-4">
          <KeyFigure
            label={t.table.gamesOf(challenge.maxGames)}
            size="sm"
            value={games.length}
          />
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
        </div>
        {!rank && games.length > 0 && (
          <Banner
            title={t.player.placements(Math.min(games.length, PLACEMENTS - 1))}
          >
            {t.player.placementsText(placementsLeft(games.length))}
          </Banner>
        )}

        <Block title={t.player.curve}>
          {games.length > 0 && player.curve.length > 0 ? (
            <RankCurve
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
        <Block title={t.player.champions}>
          <Champions isMe={isMe} player={player} />
        </Block>
        {games.length > 0 && (
          <Block title={t.player.games}>
            <Games player={player} />
          </Block>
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
        <Crest rank={rank} />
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

function Champions({ player, isMe }: { player: Racer; isMe: boolean }) {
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

function Games({ player: { games } }: { player: Racer }) {
  const { t } = useLanguage()
  const [all, setAll] = useState(false)
  const latest = [...games].reverse()
  return (
    <>
      <ul className="m-0 list-none p-0">
        {(all ? latest : latest.slice(0, FIRST_GAMES)).map((game) => (
          <GameRow game={game} key={game.matchId} />
        ))}
      </ul>
      {!all && games.length > FIRST_GAMES && (
        <Button onClick={() => setAll(true)} variant="secondary">
          {t.player.allGames(games.length)}
        </Button>
      )}
    </>
  )
}

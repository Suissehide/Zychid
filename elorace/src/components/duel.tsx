import { cn } from '@zychid/ui/cn'
import { useRankName } from '@zychid/ui/site/riot-account'
import type { CSSProperties, ReactNode } from 'react'

import type { Card, Emblem, RankBy, Row } from '../api'
import { duelOf } from '../challenge'
import { useLanguage } from '../i18n'
import { fullRank, type Squad, squadsOf, teamDuel } from '../teams'
import { useFaces } from './faces'
import { DuelLive, livesOf } from './live'
import { signed } from './ranking'
import { EmblemTile } from './team'
import { MainUnits } from './tft'

interface Side {
  name: string
  text: string
  image?: string
  /** Partie de l'image à garder. */
  focus?: string
  /** Pour une équipe, à côté du nom. */
  emblem?: Emblem
}

/** Largeur de l'emblème, comptée en lettres pour que le nom tienne à côté. */
const EMBLEM_LETTERS = 2

function Half({
  side,
  isRight = false,
  isYellow,
}: {
  side: Side
  isRight?: boolean
  isYellow: boolean
}) {
  const { image, focus, emblem, name } = side
  return (
    <div
      className={cn(
        'duel-side',
        isRight ? 'duel-right' : 'duel-left',
        isYellow && 'text-ground',
      )}
    >
      {image ? (
        <img
          alt=""
          className="duel-image"
          src={image}
          style={{ objectPosition: focus }}
        />
      ) : (
        <span className="duel-image bg-line" />
      )}
      <span
        className={cn('duel-flat', isYellow ? 'bg-primary' : 'bg-surface')}
      />
      <div className="duel-text">
        <span
          className={cn(
            'flex items-center gap-3 lg:gap-5',
            isRight && 'lg:flex-row-reverse',
          )}
        >
          {emblem && (
            <EmblemTile
              className="max-lg:size-11!"
              emblem={emblem}
              size={72}
              tone={isYellow ? 'flat' : 'plain'}
            />
          )}
          <span
            className="display duel-name"
            style={
              {
                '--length': name.length + (emblem ? EMBLEM_LETTERS : 0),
              } as CSSProperties
            }
          >
            {name}
          </span>
        </span>
        <span className="font-bold text-nav lg:text-[19px] lg:leading-[27px]">
          {side.text}
        </span>
      </div>
    </div>
  )
}

/** Deux joueurs ou deux équipes face à face, l'écart au milieu. */
export const Duel = ({
  left,
  right,
  score,
  text,
  yellow = 'right',
  children,
}: {
  left: Side
  right: Side
  score: string
  text?: string
  /** Mon côté. */
  yellow?: 'left' | 'right'
  /** Posé sur l'image de gauche. */
  children?: ReactNode
}) => (
  <div className={cn('duel', left.emblem && 'duel-teams')}>
    <div className="duel-frame">
      <Half isYellow={yellow === 'left'} side={left} />
      <Half isRight isYellow={yellow === 'right'} side={right} />
      {children}
      <div className="duel-score flex flex-col items-center bg-ink text-ground">
        <span className="num text-[48px] leading-[53px] lg:text-[72px] lg:leading-[79px]">
          {score}
        </span>
        {text && <span className="font-bold text-sm lg:text-base">{text}</span>}
      </div>
    </div>
  </div>
)

export function usePlayerText() {
  const { t } = useLanguage()
  const rankName = useRankName()
  return ({ userId, alias, place, rank }: Row, meId?: string) => {
    const parts = [
      ...(alias ? [alias] : []),
      place === null ? t.unplaced : t.place(place),
      ...(rank ? [rankName(rank), t.lp(rank.leaguePoints ?? 0)] : []),
    ].join(', ')
    return userId === meId ? t.mine(parts) : parts
  }
}

/** Le duel du moment dans un défi ; rien tant que deux joueurs ne sont pas classés. */
export function ChallengeDuel({
  rows,
  rankBy,
  meId,
  withLive,
}: {
  rows: Row[]
  rankBy: RankBy
  meId?: string
  /** Proposer de regarder le rival en live. */
  withLive?: boolean
}) {
  const { t } = useLanguage()
  const textOf = usePlayerText()
  const isTft = rows.some(({ unit }) => unit)
  const { art } = useFaces(isTft)
  const duel = duelOf(rows, rankBy, meId)
  if (!duel) {
    return null
  }
  const [live] = withLive
    ? livesOf([duel.left]).filter(({ userId }) => userId !== meId)
    : []
  const side = (row: Row) => ({
    name: row.displayName,
    ...art(row),
    text: textOf(row, meId),
  })
  return (
    <>
      <Duel
        left={side(duel.left)}
        right={side(duel.right)}
        score={duel.gap ? t.lp(duel.gap) : t.duel.tie}
        text={duel.gap ? t.duel[duel.kind] : undefined}
      >
        {live && <DuelLive row={live} />}
      </Duel>
      {isTft && <MainUnits {...duel} />}
    </>
  )
}

/** Le total ou le rang moyen d'une équipe, écrit. */
export function useTeamScore() {
  const { t } = useLanguage()
  const rankName = useRankName()
  return ({ points, total }: Squad, rankBy: RankBy) => {
    if (rankBy === 'progress') {
      return `${signed(total)} LP`
    }
    if (points === null) {
      return t.teams.noAverage
    }
    const rank = fullRank(points)
    return t.teams.rankAverage(rankName(rank), rank.leaguePoints ?? 0)
  }
}

/** Le côté d'une équipe : l'image de celui qui apporte le plus. */
export function useTeamSide(rows: Row[], rankBy: RankBy) {
  const { t } = useLanguage()
  const score = useTeamScore()
  const { art } = useFaces(rows.some(({ unit }) => unit))
  return (squad: Squad, isMine: boolean) => {
    const face = squad.members.find(({ champion, unit }) => champion || unit)
    const text = [
      squad.place === null ? t.unplaced : t.place(squad.place),
      score(squad, rankBy),
    ].join(', ')
    return {
      name: squad.name,
      emblem: squad.emblem,
      ...(face && art(face)),
      text: isMine ? t.teams.mineIs(text) : text,
    }
  }
}

/** Mon équipe contre la plus proche ; rien tant que deux équipes ne sont pas classées. */
export function TeamsDuel({
  challenge: { teams, players, rankBy },
  meId,
}: {
  challenge: Pick<Card, 'teams' | 'rankBy'> & { players: Row[] }
  meId?: string
}) {
  const { t } = useLanguage()
  const side = useTeamSide(players, rankBy)
  const mine = players.find(({ userId }) => userId === meId)?.teamId
  const duel = teamDuel(squadsOf(teams, players), rankBy, mine)
  if (!duel) {
    return null
  }
  const { gap, kind } = duel
  // L'équipe en tête reste à gauche, même quand c'est la mienne.
  const isLeading = kind === 'ahead'
  const [left, right] = isLeading
    ? [duel.right, duel.left]
    : [duel.left, duel.right]
  return (
    <Duel
      left={side(left, left.id === mine)}
      right={side(right, right.id === mine)}
      score={gap ? t.lp(gap) : t.duel.tie}
      text={gap ? t.duel[kind] : undefined}
      yellow={isLeading ? 'left' : 'right'}
    />
  )
}

/** Le duel d'un défi, entre joueurs ou entre équipes. */
export const AnyDuel = ({
  challenge,
  meId,
  withLive,
}: {
  challenge: Pick<Card, 'teams' | 'teamSize' | 'rankBy'> & { players: Row[] }
  meId?: string
  withLive?: boolean
}) =>
  challenge.teamSize === null ? (
    <ChallengeDuel
      meId={meId}
      rankBy={challenge.rankBy}
      rows={challenge.players}
      withLive={withLive}
    />
  ) : (
    <TeamsDuel challenge={challenge} meId={meId} />
  )

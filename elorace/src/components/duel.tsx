import { useRankName } from '@zychid/ui/site/riot-account'
import type { CSSProperties } from 'react'

import type { RankBy, Row } from '../api'
import { duelOf } from '../challenge'
import { useLanguage } from '../i18n'
import { useFaces } from './faces'
import { MainUnits } from './tft'

interface Side {
  name: string
  text: string
  image?: string
  /** Partie de l'image à garder. */
  focus?: string
}

function Half({ side, isRight }: { side: Side; isRight?: boolean }) {
  const { image, focus } = side
  return (
    <div
      className={`duel-side ${isRight ? 'duel-right text-ground' : 'duel-left'}`}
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
      <span className={`duel-flat ${isRight ? 'bg-primary' : 'bg-surface'}`} />
      <div className="duel-text">
        <span
          className="display duel-name"
          style={{ '--length': side.name.length } as CSSProperties}
        >
          {side.name}
        </span>
        <span className="font-bold text-nav lg:text-[19px] lg:leading-[27px]">
          {side.text}
        </span>
      </div>
    </div>
  )
}

/** Deux joueurs face à face, l'écart au milieu. */
export const Duel = ({
  left,
  right,
  score,
  text,
}: {
  left: Side
  right: Side
  score: string
  text?: string
}) => (
  <div className="duel">
    <div className="duel-frame">
      <Half side={left} />
      <Half isRight side={right} />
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
}: {
  rows: Row[]
  rankBy: RankBy
  meId?: string
}) {
  const { t } = useLanguage()
  const textOf = usePlayerText()
  const isTft = rows.some(({ unit }) => unit)
  const { art } = useFaces(isTft)
  const duel = duelOf(rows, rankBy, meId)
  if (!duel) {
    return null
  }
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
      />
      {isTft && <MainUnits {...duel} />}
    </>
  )
}

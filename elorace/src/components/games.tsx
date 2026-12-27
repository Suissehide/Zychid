import { ChampionImage } from '@zychid/ui/champion'
import { Note } from '@zychid/ui/data'
import { useChampions } from '@zychid/ui/site/champions'
import { Flag, X } from 'lucide-react'
import type { ReactNode } from 'react'

import type { LolGame } from '../api'
import { useLanguage } from '../i18n'
import { signed } from './ranking'

export const scoreOf = ({
  kills,
  deaths,
  assists,
}: Pick<LolGame, 'kills' | 'deaths' | 'assists'>) =>
  `${kills}/${deaths}/${assists}`

export function GameRow({
  game,
  who,
  note,
  team,
}: {
  game: LolGame
  who?: string
  /** À la place des LP, par exemple l'adversaire. */
  note?: string
  /** L'équipe du joueur. */
  team?: ReactNode
}) {
  const { t, ago } = useLanguage()
  const { name, tile } = useChampions()
  const champion = name(game.championId)
  const tone = game.win ? 'text-win' : 'text-loss'
  return (
    <li className="flex items-center gap-3.5 border-line border-t-2 py-3">
      <ChampionImage
        className="size-14 shrink-0"
        name={champion}
        src={tile(game.championId)}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center justify-between gap-2">
          <Note
            className={`font-bold text-nav ${tone}`}
            icon={game.win ? Flag : X}
            size={18}
          >
            {game.win ? t.win : t.loss}
          </Note>
          <span className="whitespace-nowrap text-muted text-xs">
            {ago(new Date(game.endedAt).toISOString())}
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-x-2.5">
          <span className="font-bold text-nav">
            {who ? `${who}, ${champion}` : champion}
          </span>
          <span className="num text-[20px] leading-[22px]">
            {scoreOf(game)}
          </span>
          <span className="text-muted text-xs">
            {t.minutes(Math.round(game.duration / 60))}
          </span>
        </span>
        {note ? (
          <span className="font-semibold text-muted text-sm">{note}</span>
        ) : (
          <span className="flex items-center gap-3 empty:hidden">
            {team}
            {game.lp !== null && (
              <span className={`shrink-0 font-bold text-sm ${tone}`}>
                {signed(game.lp)} LP
              </span>
            )}
          </span>
        )}
      </div>
    </li>
  )
}

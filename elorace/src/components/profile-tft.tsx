import { Button } from '@zychid/ui/button'
import { KeyFigure, RankCrest } from '@zychid/ui/data'
import { EmptyState } from '@zychid/ui/feedback'
import { useRankName } from '@zychid/ui/site/riot-account'
import { Swords } from 'lucide-react'
import { useState } from 'react'

import type { TftGame, TftProfile } from '../api'
import { sum } from '../challenge'
import { useLanguage } from '../i18n'
import { spread, traitsOf, unitsOf } from '../tft'
import { RankText } from './profile-head'
import { Block, Bones, LeagueCard, ProfileCurve } from './profile-parts'
import { PlaceTile, Spread, TftGameRow, UsedList } from './tft'

const USED = 3
const LAST = 10
const FIRST_GAMES = 5
const MORE = 10

export function TftSummary({
  profile,
  name,
}: {
  profile: TftProfile
  name: string
}) {
  const { t } = useLanguage()
  const { games, curve, reading } = profile
  if (games.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-x-12 gap-y-9 xl:grid-cols-[400px_minmax(0,1fr)]">
        <TftLeague profile={profile} />
        {reading ? <Bones /> : <NoGames />}
      </div>
    )
  }
  return (
    <div className="grid grid-cols-1 gap-x-12 gap-y-9 xl:grid-cols-[400px_minmax(0,1fr)] xl:grid-rows-[auto_1fr]">
      <TftLeague profile={profile} />
      <div className="flex min-w-0 flex-col gap-9 xl:col-start-2 xl:row-span-2 xl:row-start-1">
        <Block title={t.tft.places}>
          <Spread games={games} />
        </Block>
        <Block title={t.profile.curve}>
          <ProfileCurve curve={curve} name={name} />
        </Block>
        <TftGames first={FIRST_GAMES} games={games} />
      </div>
      <div className="flex min-w-0 flex-col gap-9">
        <Used games={games} limit={USED} />
      </div>
    </div>
  )
}

function TftLeague({ profile }: { profile: TftProfile }) {
  const { t, decimal } = useLanguage()
  const rankName = useRankName()
  const { leagues, games, best } = profile
  if (!leagues) {
    return null
  }
  if (!leagues.main.tier) {
    return (
      <LeagueCard
        label={t.profile.ranked}
        league={leagues.main}
        placements={games.length}
      />
    )
  }
  const firsts = spread(games)[0] ?? 0
  return (
    <div className="flex flex-col gap-3 self-start bg-surface p-5">
      <span className="font-semibold text-muted text-sm">
        {t.profile.ranked}
      </span>
      <span className="flex items-center gap-4">
        <RankCrest size={60} tier={leagues.main.tier} />
        <RankText rank={leagues.main} size="lg" />
      </span>
      {best && (
        <span className="text-muted text-sm">
          {t.profile.best(`${rankName(best)}, ${t.lp(best.leaguePoints ?? 0)}`)}
        </span>
      )}
      {games.length > 0 && (
        <span className="flex justify-between gap-3">
          <KeyFigure
            label={t.profile.topsOf(games.length)}
            size="sm"
            value={games.filter(({ win }) => win).length}
          />
          <KeyFigure
            label={t.profile.firsts(firsts)}
            size="sm"
            value={firsts}
          />
          <KeyFigure
            label={t.tft.averageOf}
            size="sm"
            value={decimal(
              sum(games, ({ placement }) => placement) / games.length,
            )}
          />
        </span>
      )}
    </div>
  )
}

function Used({ games, limit }: { games: TftGame[]; limit?: number }) {
  const { t } = useLanguage()
  return (
    <>
      <Block title={t.tft.traitsPlayed}>
        <UsedList
          items={traitsOf(games).slice(0, limit)}
          kind="trait"
          note={t.tft.lowest}
        />
      </Block>
      <Block title={t.tft.unitsPlayed}>
        <UsedList
          items={unitsOf(games).slice(0, limit)}
          kind="unit"
          note={t.tft.lowest}
        />
      </Block>
    </>
  )
}

export const TftUsed = ({ games }: { games: TftGame[] }) =>
  games.length === 0 ? (
    <NoGames />
  ) : (
    <div className="grid grid-cols-1 gap-x-16 gap-y-9 lg:grid-cols-2">
      <Used games={games} />
    </div>
  )

export function TftGames({
  games,
  first = MORE,
}: {
  games: TftGame[]
  /** Combien en montrer au départ. */
  first?: number
}) {
  const { t } = useLanguage()
  const [count, setCount] = useState(first)
  if (games.length === 0) {
    return <NoGames />
  }
  return (
    <Block title={t.profile.list}>
      {games.length >= LAST && (
        <div className="flex flex-col gap-2">
          <span className="font-semibold text-muted text-sm">
            {t.tft.lastTen}
          </span>
          <span className="flex gap-1">
            {games.slice(0, LAST).map(({ matchId, placement }) => (
              <PlaceTile isSmall key={matchId} place={placement} />
            ))}
          </span>
        </div>
      )}
      <ul className="m-0 list-none p-0">
        {games.slice(0, count).map((game) => (
          <TftGameRow game={game} key={game.matchId} />
        ))}
      </ul>
      {games.length > count && (
        <Button
          block
          onClick={() => setCount(count + MORE)}
          variant="secondary"
        >
          {t.profile.more}
        </Button>
      )}
    </Block>
  )
}

function NoGames() {
  const { t } = useLanguage()
  return (
    <EmptyState
      icon={<Swords size={40} />}
      text={t.profile.noneText}
      title={t.profile.none}
    />
  )
}

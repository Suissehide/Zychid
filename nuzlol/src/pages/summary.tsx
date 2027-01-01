import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Button } from '@zychid/ui/button'
import { EmptyState } from '@zychid/ui/feedback'
import { StatSection, TILES, Tile } from '@zychid/ui/figures'
import { PageTitle } from '@zychid/ui/layout'
import { useChampions } from '@zychid/ui/site/champions'
import { Page } from '@zychid/ui/site/page'
import { Loading, Problem } from '@zychid/ui/site/problems'
import { useTitle } from '@zychid/ui/site/title'
import {
  ArrowRight,
  Clock,
  Crosshair,
  Flag,
  Flame,
  Gem,
  HeartPulse,
  Route,
  Skull,
  Trophy,
} from 'lucide-react'
import { useState } from 'react'

import { queries, type Summary } from '../api'
import { ChampionTable } from '../components/stats'
import { useLanguage } from '../i18n'

const SHOWN = 10

export function SummaryPage() {
  const { t } = useLanguage()
  const { data, error } = useQuery(queries.summary)
  useTitle(t.career.title)
  if (error && !data) {
    return <Problem error={error} />
  }
  if (!data) {
    return <Loading />
  }
  return (
    <Page className="gap-10 lg:gap-15">
      <div className="flex flex-col gap-3">
        <PageTitle>{t.career.title}</PageTitle>
        {data.games > 0 && (
          <p className="m-0 font-semibold text-muted">
            {t.career.text(data.runs, data.over)}
          </p>
        )}
      </div>
      {data.games > 0 ? (
        <>
          <Totals summary={data} />
          <StatSection title={t.career.records}>
            <Records records={data.records} />
          </StatSection>
          <StatSection title={t.career.champions}>
            <Champions champions={data.champions} />
          </StatSection>
        </>
      ) : (
        <EmptyState text={t.career.emptyText} title={t.career.emptyTitle}>
          <Button asChild>
            <Link to={data.runs > 0 ? '/runs' : '/commencer'}>
              {data.runs > 0 ? t.nav.runs : t.nav.start}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </EmptyState>
      )}
    </Page>
  )
}

function Totals({ summary }: { summary: Summary }) {
  const { t, percent } = useLanguage()
  const { games, wins, minutes, captures, died, left } = summary
  return (
    <div className={TILES}>
      <Tile
        className="text-win"
        icon={Flag}
        label={t.stats.winrate}
        text={t.stats.record(wins, games - wins)}
        value={percent(wins / games)}
      />
      <Tile
        icon={Clock}
        label={t.career.games}
        text={t.stats.duration(Math.floor(minutes / 60), minutes % 60)}
        value={games}
      />
      <Tile icon={Gem} label={t.career.captured} value={captures} />
      <Tile
        icon={Skull}
        label={t.career.fallen}
        text={t.career.fallenText(died, left)}
        value={died + left}
      />
    </div>
  )
}

const RECORDS = [
  ['wins', Trophy],
  ['games', Route],
  ['captures', Gem],
  ['streak', Flame],
  ['survival', HeartPulse],
  ['kills', Crosshair],
] as const

function Records({ records }: { records: Summary['records'] }) {
  const { t } = useLanguage()
  const { name } = useChampions()
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 lg:grid-cols-3 lg:gap-4">
      {RECORDS.map(([key, icon]) => {
        const record = records[key]
        if (!record) {
          return null
        }
        const { value, championId, run } = record
        const where = run.isOver ? run.name : t.career.ongoing(run.name)
        return (
          <li className="grid" key={key}>
            <Link
              className="grid text-ink no-underline hover:outline-2 hover:outline-muted"
              params={{ runId: run.id }}
              to="/runs/$runId"
            >
              <Tile
                className={key === 'wins' ? 'text-primary' : ''}
                icon={icon}
                label={t.career.record[key]}
                text={
                  championId === undefined
                    ? where
                    : `${name(championId)}, ${where}`
                }
                value={value}
              />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function Champions({ champions }: { champions: Summary['champions'] }) {
  const { t } = useLanguage()
  const [isOpen, setOpen] = useState(false)
  return (
    <>
      <ChampionTable
        champions={isOpen ? champions : champions.slice(0, SHOWN)}
      />
      {!isOpen && champions.length > SHOWN && (
        <Button
          className="self-start"
          onClick={() => setOpen(true)}
          variant="secondary"
        >
          {t.career.all(champions.length)}
        </Button>
      )}
    </>
  )
}

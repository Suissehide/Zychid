import { ChampionImage } from '@zychid/ui/champion'
import { Gauge } from '@zychid/ui/data'
import { PageTitle } from '@zychid/ui/layout'
import { HEROES, useChampions } from '@zychid/ui/site/champions'
import { Questions } from '@zychid/ui/site/landing'
import { Page } from '@zychid/ui/site/page'
import { useTitle } from '@zychid/ui/site/title'
import type { ReactNode } from 'react'

import { useLanguage } from '../i18n'

function Example({
  title,
  label,
  max,
  rows,
}: {
  title: string
  label: string
  max: number
  rows: { champion: number; text: string; value: number }[]
}) {
  const { t } = useLanguage()
  const { name, tile } = useChampions()
  const danger = max === 10 ? 3 : 1
  return (
    <div className="mt-4 max-w-[560px] bg-surface px-4 pt-4 pb-1">
      <span className="font-bold">{title}</span>
      <ul className="m-0 mt-3 list-none p-0">
        {rows.map((row) => (
          <li
            className="flex items-center gap-3 border-line border-t-2 py-2"
            key={row.text}
          >
            <ChampionImage
              className="size-10 shrink-0"
              name={name(row.champion)}
              src={tile(row.champion)}
            />
            <div className="min-w-0 flex-1">
              <span className="font-semibold text-xs">{row.text}</span>
              <div className="[&_[role=img]>span:first-child]:sr-only">
                <Gauge
                  danger={row.value > 0 && row.value <= danger}
                  label={label}
                  max={max}
                  text={t.gauge(label, row.value, max)}
                  value={row.value}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function RulesPage() {
  const { t } = useLanguage()
  useTitle(t.rules.title)
  const { name } = useChampions()
  const { ahri, lux, yasuo } = HEROES
  const { rules } = t
  const examples: Record<number, ReactNode> = {
    4: (
      <Example
        label={t.loyalty}
        max={10}
        rows={[
          { champion: ahri, text: rules.play(12, name(ahri)), value: 3 },
          { champion: lux, text: rules.play(13, name(lux)), value: 2 },
          { champion: ahri, text: rules.play(14, name(ahri)), value: 1 },
          { champion: yasuo, text: rules.play(15, name(yasuo)), value: 10 },
        ]}
        title={rules.loyaltyExample}
      />
    ),
    5: (
      <Example
        label={t.energy}
        max={5}
        rows={[
          { champion: ahri, text: rules.play(3, name(ahri)), value: 2 },
          { champion: ahri, text: rules.play(4, name(ahri)), value: 1 },
          { champion: ahri, text: rules.locks(5), value: 0 },
          { champion: lux, text: rules.waits(6, name(ahri)), value: 0 },
          { champion: lux, text: rules.returns(7, name(ahri)), value: 5 },
        ]}
        title={rules.energyExample}
      />
    ),
  }
  const link =
    'inline-flex min-h-11 items-center font-semibold text-ink text-nav underline'
  return (
    <Page>
      <PageTitle>{rules.title}</PageTitle>
      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10">
        <nav aria-label={rules.summary} className="flex flex-col items-start">
          <span className="font-semibold text-muted text-sm">
            {rules.summary}
          </span>
          {rules.sections.map(([title], index) => (
            <a className={link} href={`#regle-${index + 1}`} key={title}>
              {title}
            </a>
          ))}
          <a className={link} href="#questions">
            {rules.questions}
          </a>
        </nav>
        <div className="flex flex-col gap-10 lg:gap-12">
          {rules.sections.map(([title, text], index) => (
            <section id={`regle-${index + 1}`} key={title}>
              <h2 className="display m-0 mb-2.5 text-[42px] leading-[42px]">
                {title}
              </h2>
              <p className="m-0 max-w-[660px]">{text}</p>
              {examples[index]}
            </section>
          ))}
          <section id="questions">
            <h2 className="display m-0 mb-4 text-[42px] leading-[42px]">
              {rules.questions}
            </h2>
            <Questions items={rules.answers} />
          </section>
        </div>
      </div>
    </Page>
  )
}

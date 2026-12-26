import { PageTitle } from '../layout'
import { useLanguage } from './language'
import { Page } from './page'
import { useTitle } from './title'

type Section = readonly [title: string, text: string]

/** Conditions, confidentialité : un sommaire et des parties numérotées. */
export function TextPage({
  title,
  date,
  sections,
}: {
  title: string
  date?: string
  sections: readonly Section[]
}) {
  const { t } = useLanguage()
  useTitle(title)
  return (
    <Page>
      <div className="flex flex-col gap-3">
        <PageTitle>{title}</PageTitle>
        {date && <span className="text-muted text-sm">{date}</span>}
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10">
        <nav aria-label={t.summary} className="flex flex-col items-start">
          <span className="font-semibold text-muted text-sm">{t.summary}</span>
          {sections.map(([heading], index) => (
            <a
              className="inline-flex min-h-11 items-center font-semibold text-ink text-nav underline"
              href={`#partie-${index + 1}`}
              key={heading}
            >
              {index + 1}. {heading}
            </a>
          ))}
        </nav>
        <div className="flex flex-col gap-8">
          {sections.map(([heading, text], index) => (
            <section id={`partie-${index + 1}`} key={heading}>
              <h2 className="display m-0 mb-2 text-[32px] leading-8">
                {index + 1}. {heading}
              </h2>
              <p className="m-0 max-w-[640px]">{text}</p>
            </section>
          ))}
        </div>
      </div>
    </Page>
  )
}

export function NoticesPage() {
  const { t } = useLanguage()
  return <TextPage sections={t.notices} title={t.footer.notices} />
}

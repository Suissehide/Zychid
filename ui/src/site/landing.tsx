import type { ReactNode } from 'react'

import { cn } from '../cn'

export function Section({
  title,
  text,
  wide,
  children,
}: {
  title: string
  text: string
  /** Contenu bord à bord, plus loin du titre. */
  wide?: boolean
  children: ReactNode
}) {
  return (
    <section
      className={cn(
        'flex flex-col',
        wide ? 'gap-12 lg:gap-[104px]' : 'gap-4 lg:gap-8',
      )}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-[60px]">
        <BigTitle>{title}</BigTitle>
        <p className="m-0 text-pretty font-medium text-base text-muted lg:self-end lg:text-lead">
          {text}
        </p>
      </div>
      {children}
    </section>
  )
}

export const BigTitle = ({ children }: { children: ReactNode }) => (
  <h2 className="display m-0 max-w-[820px] text-[44px] leading-[44px] lg:text-[72px] lg:leading-[68px]">
    {children}
  </h2>
)

export const Questions = ({
  items,
}: {
  items: readonly (readonly string[])[]
}) => (
  <dl className="m-0">
    {items.map(([question, answer]) => (
      <div className="border-line border-t-2 py-4" key={question}>
        <dt className="font-bold text-[18px] leading-[25px]">{question}</dt>
        <dd className="m-0 mt-1 max-w-[640px] font-medium text-base text-muted">
          {answer}
        </dd>
      </div>
    ))}
  </dl>
)

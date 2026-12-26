import type { ReactNode } from 'react'

export function Section({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-5 lg:gap-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <BigTitle>{title}</BigTitle>
        <p className="m-0 max-w-[460px] text-base text-muted lg:text-lead">
          {text}
        </p>
      </div>
      {children}
    </section>
  )
}

export const BigTitle = ({ children }: { children: ReactNode }) => (
  <h2 className="display m-0 max-w-[820px] text-[48px] leading-[46px] lg:text-[72px] lg:leading-[68px]">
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
        <dt className="font-bold">{question}</dt>
        <dd className="m-0 mt-1 max-w-[640px] text-muted text-nav">{answer}</dd>
      </div>
    ))}
  </dl>
)

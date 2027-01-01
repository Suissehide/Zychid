import { buttonClass } from '@zychid/ui/button'
import { Versus } from '@zychid/ui/champion'
import { EloraceLogo, NuzlolLogo } from '@zychid/ui/logos'
import { BigTitle } from '@zychid/ui/site/landing'
import { Page } from '@zychid/ui/site/page'
import { ArrowRight } from 'lucide-react'

import { SITES, siteUrl } from './sites'
import { useLanguage } from './texts'

/** Le logo de chaque site et le champion de son propre accueil. */
const LOOKS = {
  nuzlol: { Logo: NuzlolLogo, champion: 'Yasuo' },
  elorace: { Logo: EloraceLogo, champion: 'Ahri' },
}

export function HomePage() {
  const { t } = useLanguage()
  return (
    <>
      <div className="flex justify-center bg-primary text-ground">
        <div className="flex w-full max-w-[1440px] flex-col gap-2 px-5 py-6 lg:flex-row lg:items-end lg:justify-between lg:gap-[60px] lg:px-14 lg:py-7">
          <h1 className="display m-0 text-[60px] leading-[64px] lg:text-[112px] lg:leading-[100px]">
            {t.title}
          </h1>
          <p className="m-0 max-w-[400px] font-medium lg:pb-2 lg:text-[22px] lg:leading-[31px]">
            {t.text}
          </p>
        </div>
      </div>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0 pt-1.5">
        {SITES.map((site) => {
          const { Logo, champion } = LOOKS[site]
          return (
            <li key={site}>
              <a
                className="door block text-ink no-underline"
                href={siteUrl(site, location.href)}
              >
                <Versus
                  className="items-start gap-4 @min-[720px]:pr-14"
                  focus="97% 0"
                  height={320}
                  image={`https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${champion}_0.jpg`}
                  imageHeight={200}
                  tone="surface"
                  width="50.5%"
                >
                  <Logo className="text-[80px] lg:text-[112px]" />
                  <p className="m-0 max-w-[520px] text-pretty font-medium lg:text-lead">
                    {t.sites[site]}
                  </p>
                  <span className={buttonClass()}>
                    {t.go}
                    <ArrowRight aria-hidden />
                  </span>
                </Versus>
              </a>
            </li>
          )
        })}
      </ul>
      <Page className="gap-6 pt-12 pb-14 lg:gap-10 lg:pt-[72px] lg:pb-20">
        <BigTitle>{t.sameTitle}</BigTitle>
        <ul className="m-0 grid list-none grid-cols-1 p-0 lg:grid-cols-3 lg:gap-10">
          {t.same.map(([title, text]) => (
            <li className="border-line border-t-2 py-4" key={title}>
              <h3 className="display m-0 text-[28px] leading-7 lg:text-[36px] lg:leading-9">
                {title}
              </h3>
              <p className="m-0 mt-2 font-medium text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </Page>
    </>
  )
}

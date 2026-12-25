import { PageTitle } from '@zychid/ui/layout'

import { Page } from '../components/page'
import { useLanguage } from '../i18n'

type Section = readonly [title: string, text: string]

function TextPage({
  title,
  date,
  sections,
}: {
  title: string
  date: string
  sections: readonly Section[]
}) {
  const { t } = useLanguage()
  return (
    <Page>
      <div className="flex flex-col gap-3">
        <PageTitle>{title}</PageTitle>
        <span className="text-muted text-sm">{date}</span>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10">
        <nav aria-label={t.rules.summary} className="flex flex-col items-start">
          <span className="font-semibold text-muted text-sm">
            {t.rules.summary}
          </span>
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

const PRIVACY = {
  fr: [
    [
      'Ce que nous gardons',
      'Ton pseudo, ton image, ta langue, l’identifiant de ton compte Discord ou Google, tes comptes Riot vérifiés avec leur rang et les parties jouées pendant tes runs.',
    ],
    [
      'Ce que nous ne gardons pas',
      'Aucun mot de passe et aucune adresse e-mail. La connexion passe par Discord ou Google, qui nous confirment seulement que c’est toi.',
    ],
    [
      'Ce qui est lu ailleurs',
      'Tes parties viennent de Riot Games. Les images des champions sont chargées depuis les serveurs de Riot, qui voient donc ton adresse IP.',
    ],
    [
      'Combien de temps',
      'Tant que ton compte existe. À sa suppression, ton profil, tes comptes Riot et tes runs disparaissent aussitôt.',
    ],
    [
      'Les cookies',
      'Un seul, pour rester connecté. Aucune publicité, aucune mesure d’audience.',
    ],
    [
      'Tes droits',
      'Tu peux corriger ton profil, retirer un compte Riot ou tout effacer depuis la page Mon compte.',
    ],
  ],
  en: [
    [
      'What we keep',
      'Your nickname, your picture, your language, the identifier of your Discord or Google account, your verified Riot accounts with their rank and the games played during your runs.',
    ],
    [
      'What we don’t keep',
      'No password and no email address. You sign in through Discord or Google, who only confirm that it’s you.',
    ],
    [
      'What comes from elsewhere',
      'Your games come from Riot Games. Champion images are loaded from Riot’s servers, which therefore see your IP address.',
    ],
    [
      'For how long',
      'As long as your account exists. When you delete it, your profile, Riot accounts and runs disappear at once.',
    ],
    ['Cookies', 'Only one, to keep you signed in. No ads, no tracking.'],
    [
      'Your rights',
      'You can edit your profile, remove a Riot account or erase everything from the My account page.',
    ],
  ],
} as const

const TERMS = {
  fr: [
    [
      'Le site',
      'Nuzlol applique les règles du Nuzlocke à tes parties de League of Legends. Il est gratuit et fait par un joueur, pour ses amis.',
    ],
    [
      'Ton compte',
      'Une connexion Discord ou Google, puis un compte Riot dont tu prouves qu’il est à toi. Ne lie jamais le compte d’un autre.',
    ],
    [
      'Le comportement',
      'Pas de pseudo ni de nom de run insultant. Un compte qui gêne les autres peut être supprimé.',
    ],
    [
      'Les résultats',
      'Les parties viennent de Riot et peuvent arriver en retard. Le site peut s’arrêter ou corriger un run en cas d’erreur.',
    ],
    [
      'Riot Games',
      'Nuzlol n’est pas soutenu par Riot Games. League of Legends et ses personnages appartiennent à Riot Games.',
    ],
  ],
  en: [
    [
      'The site',
      'Nuzlol applies Nuzlocke rules to your League of Legends games. It is free and made by a player, for friends.',
    ],
    [
      'Your account',
      'A Discord or Google sign-in, then a Riot account you prove is yours. Never link someone else’s account.',
    ],
    [
      'Behaviour',
      'No insulting nickname or run name. An account that bothers others can be removed.',
    ],
    [
      'Results',
      'Games come from Riot and may arrive late. The site may stop or fix a run if something goes wrong.',
    ],
    [
      'Riot Games',
      'Nuzlol isn’t endorsed by Riot Games. League of Legends and its characters belong to Riot Games.',
    ],
  ],
} as const

const DATE = {
  fr: 'Mis à jour le 25 décembre 2026',
  en: 'Updated on 25 December 2026',
}

export function PrivacyPage() {
  const { t, locale } = useLanguage()
  return (
    <TextPage
      date={DATE[locale]}
      sections={PRIVACY[locale]}
      title={t.footer.privacy}
    />
  )
}

export function TermsPage() {
  const { t, locale } = useLanguage()
  return (
    <TextPage
      date={DATE[locale]}
      sections={TERMS[locale]}
      title={t.footer.terms}
    />
  )
}

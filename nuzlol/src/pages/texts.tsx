import { TextPage } from '@zychid/ui/site/text-page'

import { useLanguage } from '../i18n'

const PRIVACY = {
  fr: [
    [
      'Ce que nous gardons',
      'Ton pseudo, ton image, ta langue, l’identifiant de ton compte Discord ou Google, ton adresse e-mail si tu te connectes avec, tes comptes Riot vérifiés avec leur rang et les parties jouées pendant tes runs.',
    ],
    [
      'Ce que nous ne gardons pas',
      'Ton mot de passe : nous n’en gardons qu’une empreinte, qui ne permet pas de le relire. Avec Discord ou Google, nous ne recevons ni mot de passe ni adresse e-mail. Et nous ne demandons jamais ton mot de passe Riot.',
    ],
    [
      'Les messages Discord',
      'Si tu relies un salon Discord à ton run, nous gardons son lien, son nom et ton fuseau horaire pour y écrire (champion mort ou capturé, fin du run). Le lien n’est montré à personne et il est effacé quand tu délies le salon.',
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
      'Your nickname, your picture, your language, the identifier of your Discord or Google account, your email address if you sign in with it, your verified Riot accounts with their rank and the games played during your runs.',
    ],
    [
      'What we don’t keep',
      'Your password: we only keep a fingerprint of it, which cannot be read back. With Discord or Google, we receive no password and no email address. And we never ask for your Riot password.',
    ],
    [
      'Discord messages',
      'If you link a Discord channel to your run, we keep its link, its name and your time zone to post there (champion dead or captured, end of the run). The link is shown to no one, and it is erased when you unlink the channel.',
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
      'Une connexion Discord, Google ou par e-mail, puis un compte Riot dont tu prouves qu’il est à toi. Ne lie jamais le compte d’un autre.',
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
      'A Discord, Google or email sign-in, then a Riot account you prove is yours. Never link someone else’s account.',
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

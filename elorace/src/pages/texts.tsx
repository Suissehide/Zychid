import { TextPage } from '@zychid/ui/site/text-page'

import { useLanguage } from '../i18n'

const PRIVACY = {
  fr: [
    [
      'Ce que nous gardons',
      'Ton pseudo, ton image, ta langue, l’identifiant de ton compte Discord ou Google, ton adresse e-mail si tu te connectes avec, tes comptes Riot vérifiés, leur rang et ses changements, tes parties de LoL et de TFT de la saison, avec les pseudos de ceux qui y jouaient, et le nom de ta chaîne Twitch si tu la relies.',
    ],
    [
      'Ce que nous ne gardons pas',
      'Ton mot de passe : nous n’en gardons qu’une empreinte, qui ne permet pas de le relire. Avec Discord ou Google, nous ne recevons ni mot de passe ni adresse e-mail. Et nous ne demandons jamais ton mot de passe Riot.',
    ],
    [
      'Qui voit tes résultats',
      'Dans un défi privé, seulement les inscrits. Dans un défi public, toute personne qui a le lien voit ton pseudo, tes comptes engagés, ton rang et tes parties. Si tu as relié ta chaîne Twitch, les mêmes personnes voient quand tu es en live. Tu peux le couper depuis Mon compte. Ton profil se voit par lien, avec le rang et les parties de tes comptes Riot, sauf ceux que tu caches depuis cette page.',
    ],
    [
      'Les invitations',
      'Un joueur connecté peut chercher ton pseudo pour t’inviter à un défi. Nous gardons les invitations que tu envoies et reçois, et la liste des joueurs que tu bloques, visible de toi seul. Depuis Mon compte, tu choisis qui peut t’inviter.',
    ],
    [
      'Les messages Discord',
      'Si tu relies un salon Discord à ton défi, nous gardons son lien, son nom et ton fuseau horaire pour y écrire (début, fin, nouveau 1er et résultat). Le lien n’est montré à personne et il est effacé quand tu délies le salon. Ton pseudo peut y figurer si tu joues dans ce défi. Tu choisis dans Mon compte si on peut t’y citer avec @. Nous gardons aussi pendant un mois ce qui a bougé dans tes défis, pour te le montrer à ton retour.',
    ],
    [
      'Ce qui est lu ailleurs',
      'Tes parties et ton rang viennent de Riot Games. Les images des champions et des objets sont chargées depuis les serveurs de Riot, qui voient donc ton adresse IP. Les lives viennent de Twitch : quand tu ouvres la fiche d’un joueur en live, la miniature est chargée depuis ses serveurs, qui voient aussi ton adresse IP.',
    ],
    [
      'Combien de temps',
      'Tant que ton compte existe. À sa suppression, ton profil, tes comptes Riot et ta place dans les défis disparaissent aussitôt.',
    ],
    [
      'Les cookies',
      'Un seul, pour rester connecté. Aucune publicité, aucune mesure d’audience.',
    ],
    [
      'Tes droits',
      'Tu peux corriger ton profil, quitter un défi en cours, retirer un compte Riot, délier ta chaîne Twitch ou tout effacer depuis la page Mon compte.',
    ],
  ],
  en: [
    [
      'What we keep',
      'Your nickname, your picture, your language, the identifier of your Discord or Google account, your email address if you sign in with it, your verified Riot accounts, their rank and how it changes, your LoL and TFT games of the season with the nicknames of who played in them, and the name of your Twitch channel if you link it.',
    ],
    [
      'What we don’t keep',
      'Your password: we only keep a fingerprint of it, which cannot be read back. With Discord or Google, we receive no password and no email address. And we never ask for your Riot password.',
    ],
    [
      'Who sees your results',
      'In a private challenge, only its players. In a public one, anyone with the link sees your nickname, the accounts you play with, your rank and your games. If you linked your Twitch channel, the same people see when you’re live. You can turn it off from My account. Your profile can be seen by link, with the rank and games of your Riot accounts, except those you hide from that page.',
    ],
    [
      'Invitations',
      'A signed-in player can search for your nickname to invite you to a challenge. We keep the invitations you send and receive, and the list of players you block, which only you can see. From My account, you choose who can invite you.',
    ],
    [
      'Discord messages',
      'If you link a Discord channel to your challenge, we keep its link, its name and your time zone to post there (start, end, new leader and result). The link is shown to no one, and it is erased when you unlink the channel. Your nickname can appear there if you play in that challenge. From My account, you choose whether we can mention you with @. We also keep what changed in your challenges for a month, to show you when you come back.',
    ],
    [
      'What comes from elsewhere',
      'Your games and your rank come from Riot Games. Champion and item images are loaded from Riot’s servers, which therefore see your IP address. Streams come from Twitch: when you open the page of a player who is live, the preview is loaded from its servers, which also see your IP address.',
    ],
    [
      'For how long',
      'As long as your account exists. When you delete it, your profile, Riot accounts and place in challenges disappear at once.',
    ],
    ['Cookies', 'Only one, to keep you signed in. No ads, no tracking.'],
    [
      'Your rights',
      'You can edit your profile, leave an ongoing challenge, remove a Riot account, unlink your Twitch channel or erase everything from the My account page.',
    ],
  ],
} as const

const TERMS = {
  fr: [
    [
      'Le site',
      'Elorace compare le rang d’un groupe d’amis sur League of Legends ou TFT pendant une période choisie. Il est gratuit et fait par un joueur, pour ses amis.',
    ],
    [
      'Ton compte',
      'Une connexion Discord, Google ou par e-mail, puis un compte Riot dont tu prouves qu’il est à toi. Ne lie jamais le compte d’un autre.',
    ],
    [
      'Pas d’argent',
      'Un défi se joue pour le plaisir : ni mise, ni lot, ni inscription payante.',
    ],
    [
      'Le comportement',
      'Pas de pseudo ni de nom de défi insultant. Un compte qui gêne les autres peut être supprimé.',
    ],
    [
      'Les résultats',
      'Les parties et les rangs viennent de Riot et peuvent arriver en retard. Le site peut corriger un classement en cas d’erreur.',
    ],
    [
      'Riot Games',
      'Elorace n’est pas soutenu par Riot Games. League of Legends, TFT et leurs personnages appartiennent à Riot Games.',
    ],
  ],
  en: [
    [
      'The site',
      'Elorace compares the rank of a group of friends on League of Legends or TFT over a chosen period. It is free and made by a player, for friends.',
    ],
    [
      'Your account',
      'A Discord, Google or email sign-in, then a Riot account you prove is yours. Never link someone else’s account.',
    ],
    [
      'No money',
      'Challenges are played for fun: no stakes, no prizes, no entry fees.',
    ],
    [
      'Behaviour',
      'No insulting nickname or challenge name. An account that bothers others can be removed.',
    ],
    [
      'Results',
      'Games and ranks come from Riot and may arrive late. The site may fix a ranking if something goes wrong.',
    ],
    [
      'Riot Games',
      'Elorace isn’t endorsed by Riot Games. League of Legends, TFT and their characters belong to Riot Games.',
    ],
  ],
} as const

const DATE = {
  fr: 'Mis à jour le 27 décembre 2026',
  en: 'Updated on 27 December 2026',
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

import { fr as commonFr } from '@zychid/ui/site/texts'

const s = (count: number) => (count > 1 ? 's' : '')
const NUMBERS = [
  '',
  '',
  'deux',
  'trois',
  'quatre',
  'cinq',
  'six',
  'sept',
  'huit',
  'neuf',
  'dix',
]
const pad = (value: number) => String(value).padStart(2, '0')

const common = commonFr('Elorace')

export const fr = {
  ...common,
  errors: {
    ...common.errors,
    defi: 'Seul l’organisateur peut faire ça.',
    'defi-lance': 'Le défi a commencé : ces règles ne bougent plus.',
    'defi-fini': 'Ce défi est terminé.',
    'defi-plein': 'Ce défi est complet : 50 joueurs, c’est le maximum.',
    'un-compte': 'En équipes, un seul compte Riot par joueur.',
    equipe: 'Choisis une équipe du défi.',
    'equipe-pleine': 'Cette équipe est complète.',
    'equipes-bloquees':
      'Le défi a commencé : plus personne ne change d’équipe.',
    'equipes-trop-petites':
      'Il n’y a pas assez de places pour tous les inscrits.',
    'trop-de-defis': 'Dix défis en même temps, c’est le maximum.',
    dates: 'La fin doit venir après le début, et après maintenant.',
    'trop-long': 'Un an, c’est le maximum.',
    compte: 'Choisis au moins un de tes comptes Riot.',
    inviter: 'Seuls les inscrits peuvent inviter.',
    'deja-inscrit': 'Ce joueur est déjà dans le défi.',
    'pas-d-invitations': 'Ce joueur n’accepte pas tes invitations.',
    'trop-d-invitations':
      '50 invitations sans réponse, c’est le maximum. Annules-en une.',
  } as typeof common.errors,
  nav: {
    ...common.nav,
    challenges: 'Mes défis',
    create: 'Créer un défi',
    how: 'Comment ça marche',
    questions: 'Questions',
  },
  status: { upcoming: 'À venir', active: 'En cours', done: 'Terminé' },
  time: {
    left: (days: number, hours: number, minutes: number) =>
      days > 0
        ? `${days} j ${pad(hours)} h`
        : hours > 0
          ? `${hours} h ${pad(minutes)}`
          : `${minutes} min`,
    still: (left: string) => `Encore ${left}`,
    stillDays: (days: number) =>
      days > 0 ? `Encore ${days} jour${s(days)}` : 'Dernier jour',
    startsIn: (days: number) =>
      days > 0 ? `Début dans ${days} jour${s(days)}` : 'Début aujourd’hui',
    starts: (date: string, time: string) => `Début le ${date} à ${time}`,
    since: (date: string) => `Depuis le ${date}`,
    range: (from: string, to: string) => `Du ${from} au ${to}`,
  },
  place: (n: number) => (n === 1 ? '1re' : `${n}e`),
  unplaced: 'Pas classé',
  mine: (text: string) => `Moi, ${text}`,
  lp: (n: number) => `${n} LP`,
  minutes: (n: number) => `${n} min`,
  players: (n: number) => `${n} joueur${s(n)}`,
  games: (n: number) => `${n} partie${s(n)}`,
  days: (n: number) => `${n} jour${s(n)}`,
  win: 'Victoire',
  loss: 'Défaite',

  duel: {
    behind: 'à rattraper',
    ahead: 'd’avance',
    watch: 'd’écart',
    tie: 'Égalité',
  },
  card: {
    place: 'ma place',
    behind: (gap: number, name: string) => `${gap} LP derrière ${name}`,
    ahead: (gap: number, name: string) => `${gap} LP devant ${name}`,
    tie: (name: string) => `À égalité avec ${name}`,
    outOf: (n: number) => `sur ${n}`,
    unranked: 'Pas encore classé',
    leader: (name: string) => `${name} mène`,
    winner: (name: string) => `${name} a gagné`,
    nobody: 'Personne n’est classé',
    entered: 'Tu es inscrit',
    favourite: (name: string) => `Mettre ${name} en favori`,
  },

  table: {
    place: 'Place',
    player: 'Joueur',
    move: 'Évolution',
    rank: 'Rang',
    start: 'Rang de départ',
    gain: 'Progression',
    record: 'Bilan',
    games: (max: number) => `Parties sur ${max}`,
    mains: 'Plus joués',
    stable: 'Stable',
    up: (n: number) => `Gagne ${n}`,
    down: (n: number) => `Perd ${n}`,
    final: 'Final',
    fire: (n: number) => `Série de ${n} victoires`,
    winrate: (value: string) => `${value} de winrate`,
    full: 'Maximum atteint',
    placements: (n: number) => `${n} partie${s(n)} à jouer`,
    noGame: 'Aucune partie',
    atStart: 'Au départ',
    recordOf: 'bilan',
    gamesOf: (max: number) => `parties sur ${max}`,
    streakOf: 'série en cours',
    streak: (n: number) =>
      n >= 0 ? `${n} victoire${s(n)}` : `${-n} défaite${s(-n)}`,
  },

  landing: {
    title: ['Finis', 'devant'],
    text: 'La course au climb entre potes, sur LoL ou TFT. Tu cales les dates, tu balances le lien, et on voit qui est vraiment hardstuck.',
    providers: 'Connexion avec Discord, Google ou ton e-mail',
    example: 'Exemple de défi, en cours',
    stepsTitle: 'Trois clics, c’est parti',
    stepsText: 'Fini le Google Sheet et les screens de op.gg sur le Discord.',
    steps: [
      [
        'Invite',
        'Crée ton défi et envoie le lien. Les potes arrivent avec leur compte Riot.',
      ],
      [
        'Joue',
        'Fais tes ranked comme d’hab. On récupère tout, tu touches à rien.',
      ],
      [
        'Grimpe',
        'Ça bouge à chaque partie, jusqu’au dernier jour. Tilt interdit.',
      ],
    ],
    curveTitle: 'Vois qui climb',
    curveText: 'Tout se voit sur la courbe. Même ta soirée tilt à 3 h du mat.',
    waysTitle: 'Deux façons de gagner',
    waysText: 'Tu choisis en créant le défi. Après, ça bouge plus.',
    final: 'Le meilleur rang à la fin gagne. Parfait si vous avez le même elo.',
    progress:
      'Celui qui prend le plus de LP gagne. Un Bronze peut taper un Diamant.',
    statsTitle: 'Des stats pour chambrer',
    statsText:
      'Qui carry, qui feed, qui joue à 4 h du mat. Tout est là, avec les noms.',
    questionsTitle: 'Tu te demandes',
    questions: [
      [
        'Faut que je rentre mes résultats ?',
        'Non, on lit ton rang et tes ranked tout seuls.',
      ],
      [
        'Vous voulez mon mot de passe Riot ?',
        'Jamais. Tu changes ton icône de profil, et ça prouve que le compte est à toi.',
      ],
      [
        'Et si on finit à égalité ?',
        'C’est le winrate qui tranche. Sur TFT, la meilleure place moyenne.',
      ],
      [
        'Donc le plus no-life gagne ?',
        'Tu mets un nombre max de parties. Au-delà, ça compte plus.',
      ],
      [
        'Je suis unranked, je peux venir ?',
        'Oui. Tu rentres au classement après tes placements.',
      ],
    ],
    end: 'Qui finira le plus haut ?',
  },

  home: {
    see: 'Voir le défi',
    active: 'Mes défis en cours',
    soon: 'Bientôt',
  },
  news: {
    title: 'Pendant que t’étais pas là',
    passed: (name: string, isTeam: boolean) =>
      isTeam
        ? `Ton équipe est passée devant ${name}`
        : `T’es passé devant ${name}`,
    passedText: (challenge: string, place: string, isTeam: boolean) =>
      `${challenge}, ${isTeam ? 'vous voilà' : 'te voilà'} ${place}`,
    lead: (name: string, isBack: boolean) =>
      `${name} ${isBack ? 'reprend' : 'prend'} la 1re place`,
    leadText: (challenge: string, gap: number | null) =>
      gap ? `${challenge}, ${gap} LP à rattraper` : challenge,
    accepted: (name: string) => `${name} a accepté ton invitation`,
    acceptedText: (challenge: string, players: number) =>
      `${challenge}, vous êtes ${players}`,
    declined: (name: string) => `${name} a refusé ton invitation`,
    more: (n: number) => (n > 1 ? `Voir les ${n} autres` : 'Voir la dernière'),

    settings: 'Notifications',
    mention: 'Me citer avec @ sur Discord',
    mentionHint: 'Seulement dans les défis où l’orga l’a activé.',
    mentionOff: 'Relie d’abord ton compte Discord, dans Connexions.',
    show: 'Montrer « Pendant que t’étais pas là »',
    showHint: 'Les invitations restent toujours visibles.',
  },
  overlayText:
    'Le classement à l’écran quand tu streames, avec ta ligne en jaune.',
  discord: {
    ...common.discord,
    text: 'Les moments forts du défi, direct dans votre salon.',
    goesOn: 'Le défi continue normalement.',
    sentTo: (channel: string) => `Envoyés dans #${channel}`,
    byOwner: (name: string) => `C’est ${name}, l’orga, qui règle ça.`,
    start: 'Le défi commence',
    lastDay: 'Il finit demain',
    leader: 'Quelqu’un prend la 1re place',
    leaderHint: 'Un message par heure, max.',
    result: 'Résultat final',
    calm: 'Pour pas saouler',
    quiet: 'Rien entre minuit et 9 h',
    quietHint: 'On garde les messages pour le matin.',
    mentions: 'Citer les joueurs avec @',
    mentionsHint: 'Chacun peut refuser dans son compte.',
  },
  first: {
    title: (name: string) => `Bienvenue ${name}`,
    text: 'Faut être deux pour faire la course. Trouve quelqu’un à farmer.',
    rival: 'Ton rival',
    rivalText: 'Il sait pas ce qui l’attend',
    ready: 'Prêt à climb',
    link: 'Lier mon compte',
    steps: [
      [
        'Lie ton compte Riot',
        'On lit ton rang et tes ranked. On te demande jamais ton mot de passe.',
      ],
      ['Crée un défi', 'Des dates, un nombre de parties, et comment on gagne.'],
      ['Ramène tes potes', 'Un lien à balancer sur Discord, et c’est bon.'],
    ],
  },

  list: {
    title: 'Mes défis',
    tabs: {
      active: 'En cours',
      upcoming: 'À venir',
      done: 'Terminés',
      favourites: 'Favoris',
    },
    empty: {
      active: [
        'Aucun défi en cours',
        'Lance-en un et balance le lien aux potes.',
        'Créer un défi',
      ],
      upcoming: [
        'Rien de calé',
        'Cale une date, ça laisse le temps à tout le monde de s’inscrire.',
        'Préparer un défi',
      ],
      done: [
        'Aucun défi fini',
        'Tes anciens défis et leurs classements atterriront ici.',
        'Voir mes défis en cours',
      ],
      favourites: [
        'Aucun favori',
        'Mets une étoile à un défi, il se range ici.',
        'Voir mes défis en cours',
      ],
    },
    games: 'Jeu',
    allGames: 'Tous',
    nothingOn: (game: string) => `Rien sur ${game}`,
    nothingText: 'Tes autres défis sont juste à côté.',
    seeAll: 'Voir tous les jeux',
    none: 'Personne sur la ligne de départ',
    noneText: 'Crée ton premier défi, ou gratte un lien à un pote.',
    haveLink: 'J’ai un lien',
    paste: 'Colle le lien reçu',
    pasteError: 'Ce n’est pas un lien d’invitation Elorace',
    open: 'Ouvrir',
  },

  form: {
    create: 'Créer un défi',
    edit: 'Modifier le défi',
    name: 'Nom du défi',
    nameHint: '32 caractères max.',
    nameError: 'Donne-lui un nom',
    game: 'Jeu',
    whichGame: 'Quel jeu ?',
    lol: 'SoloQ. Le classique.',
    tft: 'Classée solo. Pas le Double Up.',
    soon: 'Bientôt',
    valorant:
      'Riot n’ouvre ses données qu’aux sites déjà approuvés. On attend le feu vert.',
    start: 'Début',
    end: 'Fin',
    zone: (zone: string) =>
      `Heure de ton pays (${zone}). Chaque joueur voit l’heure du sien.`,
    startError: 'Il manque la date',
    endError: 'La fin est avant le début',
    endPast: 'Cette date est déjà passée',
    max: 'Nombre maximal de parties',
    maxHint: 'Pour chaque compte. Au-delà, ça compte plus.',
    maxError: 'Entre 1 et 1000',
    accounts: 'Avec quel compte ?',
    accountsHint:
      'Plusieurs comptes ? Chacun a sa ligne au classement, sous ton pseudo.',
    accountsError: 'Choisis au moins un compte',
    rankBy: 'Comment on gagne',
    final: 'Rang final',
    finalText: 'Le meilleur rang à la fin gagne. Peu importe d’où tu pars.',
    progress: 'Progression',
    progressText:
      'Celui qui prend le plus de LP gagne. Même un Fer a sa chance.',
    tie: {
      lol: 'À égalité, c’est le winrate qui tranche.',
      tft: 'À égalité, la meilleure place moyenne passe devant.',
    },
    who: 'Qui voit le défi',
    public: 'Public',
    publicText: 'Tout le monde.',
    private: 'Privé',
    privateText: 'Que les inscrits.',
    submit: 'Créer le défi',
    save: 'Enregistrer',
    saved: 'Défi enregistré',
    after: 'Et après ?',
    afterText:
      'Tu récupères un lien à balancer sur Discord. Chacun s’inscrit avec son compte Riot, et ça part à la date prévue.',
    afterRules:
      'Une fois lancé, on ne touche plus au jeu, au début, au nombre de parties ni à la façon de gagner.',
    started: (date: string) => `Le défi a commencé le ${date}`,
    startedText:
      'On change pas les règles en pleine game. Le nom, la fin et la visibilité, ça oui.',
    locked: 'Bloqué depuis le début.',
    noAccount: 'Il te faut un compte Riot',
    noAccountText:
      'Tu participes à ton propre défi, donc on lit ton rang aussi.',
  },
  created: {
    note: 'Défi créé',
    title: 'Ramène du monde',
    text: (name: string, days: number) =>
      days > 0
        ? `${name} commence dans ${days} jour${s(days)}.`
        : `${name} commence aujourd’hui.`,
    started: (name: string) => `${name} a déjà commencé.`,
  },

  invite: {
    invites: (name: string) => `${name} t’invite à un défi`,
    max: 'parties au plus',
    queue: { lol: 'file comptée', tft: 'file classée' },
    dates: 'de course',
    members: (names: string[], others: number) =>
      others > 0
        ? `${names.join(', ')} et ${others} autre${s(others)}`
        : names.join(names.length === 2 ? ' et ' : ', '),
    final: 'Le meilleur rang à la fin gagne.',
    progress: 'Celui qui prend le plus de LP gagne.',
    late: 'Le défi a commencé : tes parties comptent à partir de maintenant.',
    join: 'Rejoindre',
    joined: 'C’est bon, t’es dans la course',
    signIn: 'Se connecter pour rejoindre',
    back: 'Tu reviens ici juste après.',
    need: 'Il te faut un compte Riot',
    needText: 'Deux minutes, et tu reviens ici juste après.',
    already: 'Tu es déjà inscrit',
    see: 'Voir le défi',
    over: 'Ce défi est terminé',
    overText: 'Trop tard pour celui-là. Lances-en un autre ?',
    expired: 'Cette invitation a expiré',
    ask: (name: string) => `Demande un nouveau lien à ${name}.`,
  },

  invitations: {
    waiting: (n: number) => `${n} invitation${s(n)}`,
    title: (n: number) => (n > 1 ? 'Invitations' : 'Invitation'),
    from: (name: string) => `${name} t’invite`,
    see: 'Voir l’invitation',
    seeShort: 'Voir',
    refuse: 'Refuser',
    refuseWho: (name: string) => `Refuser l’invitation à ${name}`,
    refused: 'Invitation refusée',
    refusedText: (name: string) => `${name} verra que tu passes ton tour.`,
    undo: 'Annuler le refus',
    block: (name: string) => `Ne plus recevoir d’invitations de ${name}`,
    blocked: (name: string) => `${name} ne peut plus t’inviter`,
    cancelled: 'L’invitation n’existe plus',
    cancelledText: (name: string) =>
      `${name} l’a annulée. Si c’est une erreur, demande-lui de te réinviter.`,
    back: 'Retour à mes défis',
    started: (date: string) => `Ça a commencé le ${date}`,
    startedText: 'Tu peux encore venir. Seules tes parties à venir comptent.',
    full: 'C’est complet',
    fullText:
      'Toutes les équipes se sont remplies avant ta réponse. L’invitation reste là si une place se libère.',

    invite: 'Inviter des joueurs',
    search: 'Pseudo sur Elorace',
    placeholder: 'Son pseudo',
    hint: 'Trois lettres suffisent.',
    friends: 'T’as déjà joué avec',
    shared: (n: number) =>
      n ? `${n} défi${s(n)} avec toi` : 'Jamais joué avec toi',
    send: 'Inviter',
    sendTo: (name: string) => `Inviter ${name}`,
    in: 'Déjà dans le défi',
    inside: 'Dedans',
    pending: 'Il verra ton invitation sur son accueil',
    declined: 'A refusé',
    again: 'Réinviter',
    againTo: (name: string) => `Réinviter ${name}`,
    cancelTo: (name: string) => `Annuler l’invitation de ${name}`,
    closed: 'N’accepte pas les invitations',
    closedText: 'Tu peux quand même lui envoyer le lien.',
    done: (name: string) => `${name} est invité`,
    doneText:
      'Il n’est pas encore dans le défi. Il doit accepter et choisir son compte Riot.',
    missing: 'Personne avec ce pseudo.',
    missingText:
      'Vérifie l’orthographe. S’il n’a pas de compte, envoie-lui le lien.',
    sent: 'Invitations envoyées',
    sentAgo: (ago: string) => `Envoyée ${ago}`,
    joined: 'A rejoint le défi',
    link: 'Pour ceux qui n’ont pas encore de compte. Le lien marche pour tout le monde.',

    settings: 'Invitations',
    who: 'Qui peut t’inviter',
    everyone: 'Tout le monde',
    everyoneText: 'N’importe qui avec ton pseudo.',
    friendsOnly: 'Mes potes',
    friendsText: 'Ceux avec qui t’as déjà fait un défi.',
    nobody: 'Personne',
    nobodyText: 'Le lien marche toujours.',
    blockedTitle: 'Bloqués',
    blockedText: 'Ne peut plus t’inviter',
    unblock: 'Débloquer',
    unblockWho: (name: string) => `Débloquer ${name}`,
  },

  challenge: {
    tabsLabel: 'Parties du défi',
    ranking: 'Classement',
    stats: 'Stats',
    versus: 'Face-à-face',
    share: 'Partager',
    shared: 'Lien copié',
    invite: 'Inviter',
    inviteSomeone: 'Inviter quelqu’un',
    manage: 'Gérer',
    max: (n: number) => `${n} partie${s(n)} au plus`,
    final: 'Classement par rang final',
    progress: 'Classement par progression',
    upToDate: (ago: string) => `À jour, ${ago}`,
    never: 'Pas encore lu',
    down: 'Riot ne répond pas',
    downText: (time: string) =>
      `Dernière lecture à ${time}. Ça a peut-être bougé depuis.`,
    downNever: 'On réessaie tout seuls dans quelques minutes.',
    leave: 'Quitter le défi',
    leaveAsk: 'Quitter le défi ?',
    leaveText:
      'Tes parties sortent du classement. Tu peux revenir avec une invitation.',
    left: 'Tu as quitté le défi',
    before: 'Avant le début',
    entered: (n: number) => `${n} inscrit${s(n)}`,
    alone: 'T’es tout seul au départ',
    aloneText:
      'Faut être au moins deux pour lancer la course. Balance le lien, un clic et ils sont dedans.',
    moreText:
      'Il reste de la place. Balance le lien, un clic et ils sont dedans.',
    slot: 'Slot libre',
    inviteLink: 'Lien d’invitation',
    go: 'C’est parti',
    goText: 'Personne a encore joué. First win, first blood.',
    winner: 'Vainqueur',
    winners: 'Ex æquo',
    winnerText: (rank: string, gain: string, games: number) =>
      `${rank}, ${gain} LP en ${games} partie${s(games)}`,
    noWinner: 'Personne n’a fini classé',
    noWinnerText: 'Pas de rang, pas de vainqueur. On remet ça ?',
    again: 'Relancer un défi',
    curve: 'Courbe de rang',
    curveOf: (names: string) => `Courbe de rang de ${names}`,
    curveEmpty: 'Les courbes partent à la première ranked',
    curveHint: 'Touche un joueur pour suivre sa courbe.',
    last: 'Dernières parties',
    noGames: 'Aucune partie',
    noGamesText: 'Chaque ranked tombe ici, avec les LP pris ou perdus.',
    unranked: (names: string, many: boolean) =>
      many
        ? `${names} n’ont pas fini leurs placements. Ils rentrent au classement dès qu’ils ont un rang.`
        : `${names} n’a pas fini ses placements. Il rentre au classement dès qu’il a un rang.`,
    full: (name: string, n: number) => `${name} a joué ses ${n} partie${s(n)}`,
    fullText:
      'Son rang est bloqué jusqu’à la fin. Le reste, c’est pour le plaisir.',
    tie: (a: string, b: string) => `${a} et ${b} sont à égalité`,
    tieFinal: 'Même rang, mêmes LP.',
    tieProgress: 'Autant de LP pris.',
    tieBroken: (a: string, winA: string, b: string, winB: string) =>
      `${a} passe devant au winrate : ${winA} contre ${winB} pour ${b}.`,
    tiePerfect: 'Même winrate aussi : ils partagent la place.',
  },

  player: {
    of: (place: string, n: number) => `${place} sur ${n}`,
    atStart: (place: string) => `${place} au départ`,
    close: 'Fermer',
    back: 'Retour au défi',
    now: 'Actuel',
    start: 'Au départ',
    best: 'Le plus haut',
    gained: 'LP gagnés',
    curve: 'Sa courbe',
    noCurve: 'Pas de courbe',
    noCurveMine: 'Elle part à ta première ranked du défi.',
    noCurveText: 'Elle part à sa première ranked du défi.',
    champions: 'Champions joués',
    noChampions: 'Il main qui ? On va vite savoir',
    noChampionsMine: 'Tu mains qui ? On va vite savoir',
    winrate: 'Winrate',
    games: 'Ses parties',
    allGames: (n: number) => `Voir les ${n} parties`,
    placements: (n: number) => `${n} partie${s(n)} de placement sur 5`,
    placementsText: (n: number) => `Encore ${n} et il a son rang.`,
    see: 'Voir',
    accounts: (n: number): string =>
      n > 1 ? 'Comptes engagés' : 'Compte engagé',
  },

  profile: {
    of: (name: string) => `Profil de ${name}`,
    mine: 'Mon profil',
    seasonGames: (n: number) => `${n} partie${s(n)} cette saison`,
    games: 'Jeu',
    accounts: 'Comptes Riot',
    addAccount: 'Ajouter un compte',
    noAccount: 'Aucun compte Riot',
    noAccountText: (name: string) => `${name} n’en a pas encore lié.`,
    noAccountMine: 'Lie ton compte, et tes stats arrivent ici.',
    hidden: (n: number) => `${n} compte${s(n)} caché${s(n)}`,
    hiddenText: (name: string) =>
      `${name} choisit quels comptes se voient sur son profil.`,
    isHidden: 'Caché, toi seul le vois',
    hide: 'Cacher ce compte',
    show: 'Montrer ce compte',
    hideDone: 'Compte caché : toi seul le vois ici',
    showDone: 'Compte visible sur ton profil',
    tabs: { summary: 'Résumé', champions: 'Champions', games: 'Parties' },
    tftUsed: 'Traits et unités',
    tabsLabel: 'Parties du profil',

    reading: 'On lit ses parties',
    readingText: 'Ça prend quelques minutes. Tu peux partir, ça continue.',
    readingOf: (done: number, total: number) =>
      `${done} parties lues sur ${total}`,
    downText: (date: string) =>
      `Tu vois les stats du ${date}. On réessaie tout seul.`,

    queues: {
      solo: 'SoloQ',
      flex: 'Flex',
      normal: 'Normale',
      aram: 'ARAM',
    },
    filters: { all: 'Tout', solo: 'SoloQ', flex: 'Flex', normal: 'Normales' },
    ranked: 'Classé',
    record: (wins: number, losses: number) =>
      `${wins} victoire${s(wins)}, ${losses} défaite${s(losses)}`,
    recordShort: (games: number, wins: number, losses: number) =>
      `${games} partie${s(games)}, ${wins} V, ${losses} D`,
    best: (rank: string) => `Le plus haut : ${rank}`,
    nothing: 'Aucune partie cette saison',

    latest: (n: number) =>
      n > 1 ? `${n} dernières parties` : 'Dernière partie',
    kdaOf: (score: string) => `${score} de KDA`,
    ofPlayed: (wins: number, games: number) => `${wins} sur ${games}`,
    newestFirst: 'La plus récente à gauche.',

    curve: 'Sa courbe',
    noCurve: 'Pas encore de courbe',
    noCurveText: 'Elle démarre à son premier rang.',
    newCurve: 'On vient de commencer',
    newCurveText:
      'Riot ne donne pas les anciens LP. On les note à partir d’aujourd’hui.',

    list: 'Ses parties',
    queue: 'File',
    more: 'Voir plus de parties',
    none: 'Zéro partie',
    noneIn: (queue: string) => `Zéro partie en ${queue}`,
    noneText: 'Rien cette saison sur ce compte.',
    allQueues: 'Voir toutes les files',
    remake: 'Remake',
    csOf: (cs: number, perMinute: string) => `${cs} CS, ${perMinute}/min`,
    shareOf: (share: string) => `${share} des kills`,
    visionOf: (vision: number) => `Vision ${vision}`,
    ratio: (value: string) => `KDA ${value}`,
    details: (champion: string) => `Détail de la partie avec ${champion}`,
    items: 'Objets',
    his: 'Son équipe',
    facing: 'En face',
    teamTotals: (kills: number, gold: string) =>
      `${kills} kill${s(kills)}, ${gold} d’or`,
    columns: {
      player: 'Joueur',
      kda: 'KDA',
      damage: 'Dégâts',
      gold: 'Or',
      cs: 'CS',
      vision: 'Vision',
    },
    damageNote: 'Dégâts faits aux champions.',

    champions: 'Champions',
    allChampions: 'Voir tous ses champions',
    roles: 'Postes',
    role: {
      TOP: 'Haut',
      JUNGLE: 'Jungle',
      MIDDLE: 'Milieu',
      BOTTOM: 'Bas',
      UTILITY: 'Support',
    },
    mates: 'Joue souvent avec',
    champion: 'Champion',
    allRoles: 'Tous',
    roleOf: 'Poste',
    sortBy: 'Trier par',
    sorts: { games: 'Parties jouées', winrate: 'Winrate', ratio: 'KDA' },
    csPerMinute: 'CS/min',
    damagePerMinute: 'Dégâts/min',
    vision: 'Vision',
    beaten: 'Il les mange',
    beatenNone: 'Personne pour l’instant.',
    feared: 'Il se fait manger',
    fearedNone: 'Par personne. La classe.',
    foesNote: 'Champions croisés à son poste, au moins trois fois.',

    topsOf: (games: number) => `top 4 sur ${games}`,
    firsts: (n: number): string =>
      n > 1 ? 'premières places' : 'première place',
    see: 'Voir tout son profil',
    seeGames: 'Voir ses parties du défi',
  },

  manage: {
    back: 'Retour au défi',
    title: 'Gérer le défi',
    players: 'Participants',
    organiser: 'Organisateur',
    remove: 'Retirer',
    removeWho: (name: string) => `Retirer ${name}`,
    removeAsk: (name: string) => `Retirer ${name} ?`,
    removeText:
      'Ses parties sortent du classement. L’ancien lien ne marche plus : il lui en faudra un nouveau pour revenir.',
    empty: 'Y a personne',
    emptyText: 'Balance le lien, un clic et ils sont dedans.',
    invite: 'Invitation',
    renew: 'Créer un nouveau lien',
    renewText: 'Si tu en refais un, l’ancien est mort.',
    renewed: 'Nouveau lien prêt',
    expired: 'Ce lien a expiré. Crées-en un nouveau.',
    rules: 'Règles du défi',
    rulesBefore: 'Tout se change encore, jusqu’au début.',
    rulesText: 'Tu peux encore changer le nom, la fin et la visibilité.',
    edit: 'Modifier le défi',
    delete: 'Supprimer le défi',
    deleteText: (n: number) =>
      n > 1
        ? `Le classement et les stats disparaissent pour les ${n} joueurs.`
        : 'Le classement et les stats disparaissent.',
    deleteAsk: 'Supprimer le défi ?',
    deleteWarning: (name: string, n: number) =>
      n > 1
        ? `Le classement de ${name} sera supprimé définitivement pour les ${n} joueurs.`
        : `Le classement de ${name} sera supprimé définitivement.`,
    deleteAction: 'Supprimer',
    deleted: 'Défi supprimé',
    done: 'C’est plié',
    doneText: 'Plus d’invitations, plus de kick, plus de changement de règles.',
    again: 'Relancer le même défi',
  },

  stats: {
    empty: 'Rien à compter',
    emptyText: 'Les stats arrivent dès la première ranked du défi.',
    games: (n: number) =>
      n > 1 ? `Parties à vous ${NUMBERS[n] ?? n}` : 'Parties jouées',
    gamesOf: (n: number, players: number) =>
      `${n} partie${s(n)}${players > 1 ? ` à vous ${NUMBERS[players] ?? players}` : ''}`,
    winrate: 'Winrate du groupe',
    best: 'Plus gros gain',
    bestText: (name: string) => `${name}, qui d’autre`,
    worst: 'Pire partie',
    worstText: (name: string, champion: string) => `${name} avec ${champion}`,
    records: 'Les records',
    fire: 'En feu',
    fireText: (n: number, isOngoing: boolean) =>
      `${n} victoires d’affilée${isOngoing ? ', ça continue' : ''}`,
    comeback: 'La remontada',
    comebackText: (lp: number, day: string) => `+${lp} LP le ${day}`,
    noLife: 'No-life',
    noLifeText: (n: number, weeks: number) =>
      weeks > 1
        ? `${n} partie${s(n)} en ${weeks} semaines`
        : `${n} partie${s(n)} en une semaine`,
    stuck: 'Hardstuck',
    stuckText: (n: number, rank: string) => `${n} parties, toujours ${rank}`,
    feeder: 'Le feeder',
    feederText: (score: string, champion: string) =>
      `${score} avec ${champion}`,
    night: 'Couche-tard',
    nightText: (n: number) => `${n} partie${s(n)} après minuit`,
    daily: 'Tes LP, jour par jour',
    dailyOf: (name: string) => `Les LP de ${name}, jour par jour`,
    taken: 'LP pris',
    lost: 'LP perdus',
    total: (lp: string) => `${lp} en tout`,
    wins: 'Qui gagne le plus',
    half: 'Le trait blanc, c’est 50 %.',
    hours: 'Vous jouez quand ?',
    slots: ['Matin', 'Aprem', 'Soir', 'Nuit'],
    picks: 'Les picks du défi',
  },

  versus: {
    first: 'Joueur 1',
    second: 'Joueur 2',
    score: (a: number, b: number) => `${a} à ${b}`,
    onStats: 'aux stats',
    empty: 'Faut être deux',
    emptyText: 'Le face-à-face s’ouvre dès que deux joueurs sont inscrits.',
    noGames: (name: string) => `${name} n’a pas encore joué`,
    noGamesText: 'Les stats arrivent à sa première ranked.',
    better: 'Meilleur',
    rows: {
      winrate: 'Winrate',
      games: 'Parties',
      lp: 'LP par partie',
      kda: 'KDA',
      kills: 'Kills par partie',
      deaths: 'Morts par partie',
      cs: 'CS par minute',
      vision: 'Vision par minute',
      streak: 'Plus longue série',
      tilt: 'Pire tilt',
    },
    losses: (n: number) => `${n} défaite${s(n)}`,
    mains: (name: string) => `Les mains de ${name}`,
    together: 'Quand vous tombez ensemble',
    togetherOf: 'Quand ils tombent ensemble',
    against: (n: number): string =>
      n > 1 ? 'parties l’un contre l’autre' : 'partie l’un contre l’autre',
    even: (n: number) => `${n} partout. La belle, c’est quand ?`,
    leads: (name: string, a: number, b: number) => `${name} mène ${a} à ${b}.`,
    never: 'Jamais croisés',
    neverText: 'Une ranked l’un contre l’autre, et elle s’affiche ici.',
    facing: (champion: string, score: string) => `Contre ${champion}, ${score}`,
  },

  tft: {
    first: '1re place',
    top4: 'Top 4',
    bottom: 'Bas de tableau',
    unit: (name: string, stars: number) =>
      `${name}, ${stars} étoile${s(stars)}`,
    level: (level: number, minutes: number) =>
      `Niveau ${level}, ${minutes} min`,
    times: (place: number, n: number) =>
      `${place === 1 ? '1re' : `${place}e`} place, ${n} fois`,
    tops: (n: number) => `${n} top 4`,
    bottoms: (n: number) => `${n} bas de tableau`,
    average: 'Place moyenne',
    averageOf: 'place moyenne',
    lowest: 'Place moyenne. Plus c’est bas, mieux c’est.',
    fire: (n: number) => `Série de ${n} top 4`,
    outOf: (n: number, played: number) => `${n} sur ${played}`,
    rate: (value: string) => `${value} de top 4`,
    rateOf: (value: string) => `top 4, soit ${value}`,
    topsOf: 'top 4',
    traits: 'Traits',
    mainTraits: 'Traits les plus joués',
    place: 'Place au classement du défi',
    winnerText: (rank: string, tops: number, games: number) =>
      `${rank}, ${tops} top 4 sur ${games}`,
    tieBroken: (a: string, averageA: string, b: string, averageB: string) =>
      `${a} passe devant à la place moyenne : ${averageA} contre ${averageB} pour ${b}. Le plus petit gagne.`,
    tiePerfect: 'Même place moyenne aussi : ils partagent la place.',
    newSet: (date: string) => `Un nouveau set est arrivé le ${date}`,
    newSetText:
      'Riot a baissé les rangs de tout le monde. Le défi continue, chacun repart de plus bas.',
    newSetMark: (date: string) => `Nouveau set le ${date}`,
    places: 'Ses places',
    traitsPlayed: 'Traits joués',
    unitsPlayed: 'Unités jouées',
    lastTen: '10 dernières',
    winrate: 'De top 4',
    worstText: (name: string, place: string) => `${name}, ${place}. Aïe.`,
    fireText: (n: number, isOngoing: boolean) =>
      `${n} top 4 d’affilée${isOngoing ? ', ça continue' : ''}`,
    eighth: 'Le huitième',
    eighthText: (n: number, games: number) => `8e ${n} fois sur ${games}`,
    wins: 'Qui fait le plus de top 4',
    traitsTitle: 'Les traits du défi',
    averageIs: (value: string) => `Place moyenne ${value}`,
    rows: {
      top4: 'Top 4',
      games: 'Parties',
      average: 'Place moyenne, la plus basse gagne',
      firsts: '1res places',
      lp: 'LP par partie',
      streak: 'Plus longue série de top 4',
      tilt: 'Pire tilt, bas de tableau d’affilée',
    },
    comps: (name: string) => `Les compos de ${name}`,
    together: (n: number): string =>
      n > 1 ? 'parties à la même table' : 'partie à la même table',
    ahead: (name: string, n: number, all: number) =>
      `${name} devant ${n} fois sur ${all}.`,
    neverText: 'Une ranked à la même table, et elle s’affiche ici.',
    neverPlayed: 'Jamais joué à TFT',
    newcomer: 'Ce compte n’a jamais joué à TFT',
    newcomerText:
      'Tu peux venir quand même. Tu rentres au classement après tes 5 parties de placement.',
  },

  teams: {
    title: 'Équipes',
    mode: 'On joue comment ?',
    solo: 'Solo',
    soloText: 'Chacun pour soi.',
    teams: 'Équipes',
    teamsText: 'De 2 à 8 équipes. On gagne ensemble.',
    size: 'Joueurs max par équipe',
    fewer: 'Une équipe de moins',
    more: 'Une équipe de plus',
    smaller: 'Un joueur de moins par équipe',
    bigger: 'Un joueur de plus par équipe',
    names: 'Noms et emblèmes',
    namesHint:
      'Touche l’emblème pour en changer. Chacun choisit son équipe en rejoignant, et tu peux déplacer les gens jusqu’au début.',
    first: 'Toi, tu pars dans la première.',
    nameOf: (n: number) => `Nom de l’équipe ${n}`,
    emblemOf: (name: string) => `Emblème de ${name}`,
    drop: (name: string) => `Supprimer ${name}`,
    nameError: 'Chaque équipe a son nom, et il est à elle',
    defaults: [
      'Les Hardstuck',
      'Rang 5',
      'Full tilt',
      'Bot diff',
      'Les Remplaçants',
      'Marée basse',
      'Les Étoilés',
      'After à 3 h',
    ],
    emblems: {
      hourglass: 'Sablier',
      checker: 'Damier',
      bolt: 'Éclair',
      ring: 'Anneau',
      cross: 'Croix',
      waves: 'Vagues',
      star: 'Étoile',
      sunset: 'Couchant',
    },
    maxHint: 'Par joueur. Au-delà, ça compte plus.',
    finalText:
      'On fait la moyenne des rangs. Il faut que toute l’équipe soit classée.',
    progressText:
      'On additionne les LP pris par toute l’équipe. Un pote qui tilt, ça fait mal.',
    counted: (n: number) =>
      `En rang final, un joueur entre dans la moyenne après ${n} partie${s(n)}.`,
    tie: {
      lol: 'À égalité, c’est le winrate de l’équipe qui tranche.',
      tft: 'À égalité, la meilleure place moyenne de l’équipe passe devant.',
    },
    afterText:
      'Tu balances un seul lien. Chacun choisit son équipe en arrivant, avec un seul compte Riot.',
    afterRules:
      'Une fois le défi lancé, plus personne ne change d’équipe. Même si Tom supplie.',

    invites: (name: string) => `${name} t’invite à un défi en équipes`,
    maxEach: 'parties chacun',
    adds: 'on additionne',
    averages: 'en moyenne',
    pick: 'Choisis ton équipe',
    pickOne: 'Choisis une équipe',
    free: (n: number) => `${n} place${s(n)}`,
    full: 'Complet',
    oneAccount: 'Un seul compte par joueur, sinon tu compterais deux fois.',
    join: (name: string) => `Rejoindre ${name}`,
    signIn: 'Connecte-toi pour choisir ton équipe',
    taken: (name: string) => `${name} est complet`,
    takenBy: (name: string) => `${name} t’a grillé la place.`,
    left: (names: string) => `Il en reste chez ${names}.`,
    noneLeft: 'Il n’en reste nulle part.',
    started: (date: string) => `Le défi a commencé le ${date}`,
    startedText:
      'Tu peux encore venir. Seules tes parties à venir comptent, celles d’avant sont ignorées.',
    locked: 'Une fois dedans, tu ne changes plus d’équipe.',
    allFull: 'C’est complet',
    allFullText: (n: number) =>
      `Les ${n} équipes sont pleines. Si quelqu’un s’en va, sa place se libère.`,
    allFullStarted: (n: number, date: string) =>
      `Les ${n} équipes sont pleines et le défi a commencé le ${date}. Si quelqu’un s’en va, sa place se libère.`,
    toMine: 'Retour à mes défis',
    against: (a: number, b: number) => `${a} contre ${b}`,
    uneven: (a: number, b: number) =>
      `${a} contre ${b}, et les plus forts ensemble`,
    unevenText: (owner: string) =>
      `Tu peux rester. ${owner} peut encore bouger les gens avant le début.`,

    manage: 'Gérer les équipes',
    manageHint:
      'Glisse un joueur, ou touche « Déplacer ». Au clavier : Entrée pour l’attraper, flèches pour choisir, Entrée pour poser.',
    manageHintShort: 'Glisse un joueur par la poignée, ou touche « Déplacer ».',
    balance: 'Équilibrer',
    none: 'Sans équipe',
    average: (rank: string) => `${rank} en moyenne`,
    noAverage: 'Pas de rang',
    move: 'Déplacer',
    moveWho: (name: string) => `Déplacer ${name}`,
    lockedMove: 'Bloqué',
    whereTo: 'Vers quelle équipe ?',
    freeSlot: 'Place libre',
    balanceAsk: 'On équilibre ?',
    balanceText: (names: string, many: boolean) =>
      `Selon les rangs du moment. ${names} change${many ? 'nt' : ''} d’équipe.`,
    balanced: 'C’est déjà équilibré. Personne ne bouge.',
    ranks: (rank: string, n: number) => `${rank}, ${n} rang${s(n)}`,
    confirm: 'Valider',
    moved: 'Équipes enregistrées',
    alone: (names: string, many: boolean) =>
      many ? `${names} n’ont pas d’équipe` : `${names} n’a pas d’équipe`,
    aloneText: 'Au début, ceux qui n’ont rien vont dans la plus petite.',
    unevenLp: 'Au total des LP, c’est un avantage. Assume ou équilibre.',
    unevenRank: 'En moyenne, ça ne change rien. Équilibre si ça te gêne.',
    lockedTitle: 'Les équipes sont bloquées',
    lockedText: (date: string) =>
      `Le défi a commencé le ${date}. Tu peux encore retirer un joueur, pas le déplacer.`,
    empty: 'Personne pour l’instant',

    count: (n: number) => `${n} équipe${s(n)}`,
    place: (name: string, place: string, n: number) =>
      `${name}, ${place} sur ${n}`,
    unplaced: (name: string) => `${name}, pas encore classé`,
    leader: (name: string) => `${name} mène`,
    winner: (name: string) => `${name} a gagné`,
    mine: 'Mon équipe',
    mineIs: (text: string) => `Mon équipe, ${text}`,
    maxPlayer: (n: number) => `${n} partie${s(n)} au plus par joueur`,
    view: 'Vue du classement',
    players: 'Joueurs',
    team: 'Équipe',
    total: 'Total',
    averageLabel: 'Rang moyen',
    shares: 'Ce que chacun apporte',
    played: 'Parties',
    playedOf: (n: number): string => (n > 1 ? 'parties' : 'partie'),
    noRank: 'non classé',
    rankAverage: (rank: string, lp: number) => `${rank}, ${lp} LP en moyenne`,
    waitingFor: (names: string, many: boolean) =>
      many ? `${names} n’ont pas de rang` : `${names} n’a pas de rang`,
    noneCounted: 'Personne n’a assez joué',
    details: (name: string) => `Joueurs de ${name}`,
    goneOn: (date: string) => `Retiré le ${date}`,
    goneText: (team: string, name: string) =>
      `${team} continue sans ${name}. Ses LP ne comptent plus dans le total.`,
    toCount: (n: number) => `Encore ${n} partie${s(n)} avant de compter`,
    placements: (n: number) => `${n} placement${s(n)}`,
    crown: (name: string, team: string, place: string) =>
      `${name} mène en solo. Mais ${team} n’est que ${place}.`,
    crownBecause: (name: string, who: string, team: string, place: string) =>
      `${name} mène en solo. Mais ${who} n’a pas de rang, alors ${team} n’est que ${place}.`,
    crownOut: (name: string, who: string, team: string) =>
      `${name} mène en solo. Mais ${who} n’a pas de rang, alors ${team} attend.`,
    waiting: (team: string, who: string, left: number) =>
      `${team} rentre au classement dès que ${who} a un rang. Plus que ${left}.`,
    countRule: (n: number) =>
      `Un joueur entre dans la moyenne après ${n} partie${s(n)} du défi, pour que personne ne débarque la veille avec un gros rang.`,
    tieLp: (lp: string) => `${lp} LP partout`,
    tieRank: 'Même rang moyen',
    tieBroken: (a: string, winA: string, b: string, winB: string) =>
      `${a} passe devant au winrate de l’équipe : ${winA} contre ${winB} pour ${b}.`,
    tieTft: (a: string, averageA: string, b: string, averageB: string) =>
      `${a} passe devant à la place moyenne : ${averageA} contre ${averageB} pour ${b}.`,
    tiePerfect: (a: string, b: string) => `${a} et ${b} partagent la place.`,
    minus: (name: string, lp: number) =>
      `${name} retire ${lp} LP au total. Envoie-lui un verre d’eau.`,
    curve: 'LP par équipe',
    curveRank: 'Rang moyen par équipe',
    curveHint: 'Touche une équipe pour suivre sa courbe.',
    winning: (text: string) => `Équipe gagnante, ${text}`,
    best: 'Le meilleur apport',
    bestText: (name: string, lp: string) => `${name}, ${lp} LP.`,
    bestCoffee: (name: string, lp: string, last: string) =>
      `${name}, ${lp} LP. ${last} a fait le café.`,
    entered: (n: number, all: number) => `${n} inscrit${s(n)} sur ${all}`,
    inviteText: 'Balance le lien : chacun choisit son équipe en arrivant.',

    each: (total: string, each: string) => `${total}, ${each} chacun`,
    eachHint:
      'Les tailles diffèrent : chaque total montre aussi sa moyenne par joueur.',
    stats: 'Les équipes',
    lp: 'LP pris',
    winrate: { lol: 'Winrate', tft: 'Top 4' },
    games: 'Parties jouées',
    carry: 'Le carry',
    carryText: (share: string, team: string) => `${share} des LP de ${team}`,
    dead: 'Le boulet',
    deadText: (lp: string, team: string) => `${lp} LP pour ${team}`,
    deadUnranked: '0 LP. Finis tes placements, frérot',
    steady: 'Les plus réguliers',
    steadyText: (gap: number, a: string, b: string) =>
      `${gap} LP d’écart entre ${a} et ${b}`,

    twoPlayers: 'Deux joueurs',
    twoTeams: 'Deux équipes',
    who: 'Qui affronter',
    one: 'Équipe 1',
    two: 'Équipe 2',
    unevenVersus:
      'Le total avantage la plus grande. Regarde aussi les LP par joueur.',
    rows: {
      total: 'LP au total',
      each: 'LP par joueur',
      lp: 'LP par partie',
      winrate: 'Winrate',
      average: 'Place moyenne, la plus basse gagne',
      games: 'Parties',
      streak: 'Plus longue série d’un membre',
    },
    withWho: (count: string, name: string) => `${count}, ${name}`,
    members: 'Membre contre membre',
    membersText: 'Du meilleur au moins bon.',
    nobody: 'Personne',
    noTeamGames: 'Les stats arrivent à la première ranked de chaque équipe.',
    notPlayed: (name: string) => `${name} n’a pas encore joué`,

    his: 'Son équipe',
    hisText: (names: string, place: string, n: number) =>
      names ? `Avec ${names}, ${place} sur ${n}` : `${place} sur ${n}`,
    ofTotal: 'des LP pris',
  },

  live: {
    tag: 'En live',
    short: 'Live',
    onTwitch: 'En live sur Twitch',
    isLive: (name: string) => `${name} est en live`,
    areLive: (names: string) => `${names} sont en live`,
    opensTwitch: 'Ouvre Twitch',
    opens: 'Ça ouvre Twitch dans un nouvel onglet.',
    watch: 'Regarder sur Twitch',
    watchOf: (name: string) => `Regarder ${name} sur Twitch`,
    more: (n: number) => (n > 1 ? `Voir les ${n} autres` : 'Voir l’autre'),
    noTitle: 'Stream sans titre',
    noImage: 'Pas de miniature',
    viewers: (n: number) => `spectateur${s(n)}`,
    since: (hours: number, minutes: number) =>
      hours
        ? `Depuis ${hours} h ${String(minutes).padStart(2, '0')}`
        : `Depuis ${minutes} min`,
    channel: (login: string) => `Chaîne ${login}`,
  },
  twitch: {
    text: 'Tes potes voient quand tu streames et te rejoignent en un clic.',
    link: 'Relier ma chaîne',
    linkOther: 'Relier une autre chaîne',
    retry: 'Réessayer',
    how: 'Tu passes par la page de Twitch, puis tu reviens ici. Ça ne sert pas à te connecter au site.',
    cancelled: 'T’as annulé sur Twitch',
    cancelledText: 'Rien n’a été relié. Tu peux réessayer quand tu veux.',
    taken: (login?: string) => `${login ?? 'Cette chaîne'} est déjà reliée`,
    takenText:
      'Un autre joueur du site l’utilise. Délie-la là-bas, ou relie-en une autre.',
    down: 'Twitch ne répond pas',
    downText: 'C’est eux, pas toi. Réessaie dans deux minutes.',
    yours: 'Ta chaîne',
    linked: 'Reliée',
    show: 'Montrer quand je suis en live dans mes défis',
    who: 'Visible par ceux qui voient le défi. Donc par tout le monde si le défi est public.',
    unlink: 'Délier',
    unlinked: 'Chaîne déliée',
    unlinkAsk: (login: string) => `Délier ${login} ?`,
    unlinkText:
      'Tes potes ne verront plus quand tu streames. Tu pourras la relier plus tard.',
  },

  problems: {
    missing: 'Cette page a ragequit',
    missingText:
      'Elle existe plus, ou elle a jamais existé. Tes défis, eux, sont toujours là.',
    private: 'Ce défi est privé',
    privateText:
      'Seuls les inscrits peuvent le voir. Demande un lien d’invitation à l’organisateur.',
    broken: 'On a cassé quelque chose',
    brokenText:
      'La panne vient de chez nous. Tes parties sont enregistrées, réessaie dans un instant.',
  },
}

export type Dictionary = typeof fr

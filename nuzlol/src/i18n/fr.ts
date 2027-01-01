import { fr as commonFr } from '@zychid/ui/site/texts'

const s = (count: number) => (count > 1 ? 's' : '')
/** « qu’Ahri », mais « que Garen ». */
const que = (name: string) =>
  /^[aeiouyàâéèêîïôû]/i.test(name) ? `qu’${name}` : `que ${name}`

const common = commonFr('Nuzlol')

export const fr = {
  ...common,
  errors: {
    ...common.errors,
    geste: 'Ça a bougé entre-temps. Regarde ton équipe et recommence.',
    'trop-de-runs': 'Cinq runs en cours, c’est le maximum. Finis-en un.',
    'trop-de-groupes': 'Dix groupes, c’est le maximum.',
    'groupe-plein': 'Ce groupe est complet.',
    'meme-depart':
      'Ici, tout le monde part avec les mêmes champions. Rejoins sans run, puis commences-en un.',
    'soul-link': 'Ce lien ne marche plus. Demande-en un autre à ton pote.',
    'soul-link-soi': 'C’est ton propre lien. Envoie-le à un pote.',
  } as typeof common.errors,
  nav: {
    ...common.nav,
    runs: 'Mes runs',
    start: 'Commencer un run',
    rules: 'Règles',
  },
  status: {
    active: 'En cours',
    done: 'Terminé',
    waiting: 'En attente',
    private: 'Privé',
    public: 'Public',
  },
  wins: (n: number) => `victoire${s(n)}`,
  captures: (n: number) => `capture${s(n)}`,
  alive: (n: number) => `vivant${s(n)}`,
  games: (n: number) => `partie${s(n)}`,
  loyalty: 'Loyauté',
  energy: 'Énergie',
  gauge: (label: string, value: number, max: number) =>
    `${label} ${value} sur ${max}`,
  gaugeOff: 'Énergie coupée',
  member: {
    ready: 'Disponible',
    leaving: 'Bientôt parti',
    locking: 'Bientôt verrouillé',
    both: 'Double danger',
    last: 'Dernier vivant',
    locked: (n: number) => `Encore ${n} partie${s(n)}`,
  },
  roles: {
    TOP: 'Top',
    JUNGLE: 'Jungle',
    MIDDLE: 'Mid',
    BOTTOM: 'ADC',
    UTILITY: 'Support',
  },
  modes: {
    title: 'Modes',
    role: 'Mono-rôle',
    anyRole: 'Tous les rôles',
    roleHint:
      'Ton départ et tes roulettes donnent que des champions de ce rôle.',
    mono: (role: string) => `Mono ${role.toLowerCase()}`,
    hardcore: 'Hardcore',
    hardcoreText:
      'Défaite hors équipe : deux morts au lieu d’un. Et au stockage, la loyauté baisse aussi.',
    soul: 'Soul Link',
    soulText:
      'À deux, champions liés par paires. L’un tombe, l’autre aussi. Tu envoies un lien à ton pote juste après.',
    shared: 'Même départ',
    starters: (n: number) => `${n} au départ`,
    loyalty: (n: number) => `Loyauté ${n}`,
    energy: (n: number) => `Énergie ${n}`,
  },
  settings: {
    title: 'Réglages',
    starters: 'Champions au départ',
    loyalty: 'Points de loyauté',
    energy: 'Points d’énergie',
    less: 'Moins',
    more: 'Plus',
    hint: 'De base : 5 champions, 10 de loyauté, 5 d’énergie. Au-delà de cinq, les champions vont au stockage.',
  },
  soul: {
    waiting: 'Il manque ton partenaire',
    waitingText:
      'Le run démarre quand il ouvre le lien. Les parties d’avant comptent pas.',
    link: 'Lien à envoyer à ton pote',
    cancel: 'Annuler ce run',
    keep: 'Garder le run',
    cancelAsk: 'Annuler ce run ?',
    cancelText: 'Le lien ne marchera plus et l’équipe tirée disparaît.',
    cancelled: 'Run annulé',
    joins: (name: string) => `Soul Link avec ${name}`,
    fixed: (
      starters: number,
      loyalty: number,
      energy: number,
      isHardcore: boolean,
    ) =>
      `Réglages communs : ${starters} champions au départ, ${loyalty} de loyauté, ${energy} d’énergie${isHardcore ? ', hardcore' : ''}.`,
    with: 'Lié au run de',
    hidden: 'Le run du partenaire est privé, ou il n’est plus là.',
    single: 'Pas encore lié',
    text: 'L’un meurt ou s’en va, l’autre tombe avec. Une capture se lie à la prochaine de ton partenaire.',
  },
  hero: {
    leaving: 'Bientôt parti, joue-le maintenant',
    leavesIn: (n: number) =>
      n > 1
        ? `À jouer vite : départ dans ${n} parties.`
        : 'À jouer vite : départ à la prochaine partie.',
    locking: 'Encore une partie de suite et c’est lock.',
    last: 'Énergie coupée : tu enchaînes sans limite.',
    lastText: 'Une défaite et c’est fini. Pas de pression.',
    ready: 'Le moins fidèle en ce moment',
    startTitle: 'À toi de jouer',
    startText: (queues: string) =>
      `Prends un champion de ton équipe et file en ${queues}. On gère le reste.`,
  },
  game: {
    win: 'Victoire',
    loss: 'Défaite',
    remake: 'Remake, ignoré',
    numbered: (result: string, n: number) => `${result}, partie ${n}`,
    winWith: (name: string) => `Victoire avec ${name}`,
    lossWith: (name: string) => `Défaite avec ${name}`,
    joins: (name: string) => `${name} rejoint l’équipe`,
    ko: (name: string) => `${name} est K.O.`,
    leaves: (name: string) => `${name} se casse`,
    rests: (name: string) => `${name} se repose`,
    twoLost: 'Double perte',
    manyLost: 'Lourdes pertes',
    noEffect: 'Aucun effet sur le run',
    captured: (name: string) => `${name}, à la roulette`,
    died: (name: string) => `Mort de ${name}`,
    linked: (name: string) => `${name} tombe avec son lien`,
    left: (name: string) => `${name} s’est barré, loyauté à zéro`,
    locked: (name: string) => `${name} est lock, 2 parties`,
    minutes: (n: number) => `${n} min`,
  },
  grave: {
    title: 'Cimetière',
    died: (n: number) => `Mort, partie ${n}`,
    linked: (n: number) =>
      n > 0 ? `Mort avec son lien, partie ${n}` : 'Mort avec son lien',
    left: (n: number) => `Parti, partie ${n}`,
    held: (n: number) =>
      n > 0 ? `A tenu ${n} partie${s(n)}` : 'Tombé tout de suite',
    noLoyalty: 'Loyauté à zéro',
    empty: 'Personne',
    emptyText: 'Profite, ça va pas durer.',
  },
  epitaphs: {
    Vi: 'K.O. technique.',
    Garen: 'En criant, forcément.',
    Braum: 'La porte a cédé.',
    Morgana: 'N’a rien vu venir.',
    Sona: 'Sans un bruit.',
    Zyra: 'Plantée là.',
    Ashe: 'À une flèche près.',
    Leona: 'A pris tous les coups. Tous.',
    Lux: 'S’est éteinte.',
    Yasuo: 'Le vent a tourné.',
    Teemo: 'Personne n’a insisté.',
    Thresh: 'A raté son dernier crochet.',
  } as Record<string, string>,
  landing: {
    title: ['Perds,', 'il meurt'],
    text: 'Le Nuzlocke, mais sur LoL. Cinq champions au pif, tes vraies ranked, zéro seconde chance.',
    providers: 'Connexion avec Discord, Google ou ton e-mail',
    traceTitle: 'Chaque partie compte',
    traceText:
      'Tu gagnes, tu peux choper un champion que tu as tué. Tu perds, celui que tu jouais est mort.',
    traceCapture: 'Chopée à la roulette',
    traceDead: (name: string) => `${name} est morte`,
    traceGone: (name: string) => `${name} s’en va`,
    traceDeath: 'Défaite, elle y passe',
    traceLeft: 'Dix parties sans jouer',
    drawTitle: 'Ton équipe, au pif',
    drawText:
      'Tu choisis rien. Tu prends les cinq qu’on te file et tu te débrouilles.',
    spinTitle: 'Tu gagnes, ça tourne',
    spinText:
      'Des roulettes sont cachées au hasard dans tes parties, et tu le sais qu’à la fin. Tu gagnes, elle tourne avec ceux que tu as tués, et tu repars avec un. Trop de monde ? Le reste attend au stockage.',
    nextTitle: 'Qui jouer ensuite ?',
    nextText:
      'Celui qui va te lâcher est tout en haut, en énorme. Tu peux pas le rater.',
    playNow: ', joue-le maintenant',
    legend: [
      'Fuchsia : ça sent mauvais',
      'Cadenas : il souffle',
      'Le reste : go',
    ],
    routeTitle: 'Ton run, c’est une route',
    routeText:
      'Une étape par partie, et tes morts sur le bas-côté. Elle s’allonge tant que t’as quelqu’un en vie.',
    routeImage: 'Une route de forêt en 3D, avec une étape par partie',
    benchTitle: 'Fini les OTP',
    benchText:
      'Tu oublies un champion, il se casse. Tu spammes le même, il est lock.',
    loyaltyText:
      '8 parties sans jouer Yasuo. À 0, il se casse. Une partie avec lui et ça remonte à 10.',
    energyText:
      '3 parties d’affilée avec Ahri. À 0, elle est lock pendant 2 parties. Joue quelqu’un d’autre et ça remonte à 5.',
    friendsTitle: 'Encore mieux à plusieurs',
    friendsText:
      'Chacun son run, un seul classement. Et tout le monde voit qui a perdu avec Yuumi.',
    shareTitle: 'Partage ta défaite',
    shareText:
      'Ton dernier champion est mort ? Tu as ton score et une image à poster sur Discord.',
    questionsTitle: 'Tu te demandes',
    questions: [
      [
        'Faut que je rentre mes parties à la main ?',
        'Non, on les récupère tout seuls, juste après la fin.',
      ],
      [
        'Vous voulez mon mot de passe Riot ?',
        'Jamais. Tu changes ton icône de profil, et ça prouve que le compte est à toi.',
      ],
      [
        'Ça marche en quoi ?',
        'SoloQ, Flex ou normale draft. Tu choisis au début du run.',
      ],
      [
        'Et si je joue un champion hors équipe ?',
        'Tu gagnes : rien. Tu perds : un de tes vivants meurt au pif.',
      ],
      ['Et les remakes ?', 'Ça compte pas. Aucune jauge ne bouge.'],
    ],
    endTitle: 'Qui va mourir en premier ?',
    endAction: 'Tirer mon équipe',
  },
  first: {
    title: (name: string) => `Bienvenue ${name}`,
    text: 'Ton équipe t’attend. Trois étapes, et y en a déjà un qui va mourir.',
    steps: [
      [
        'Lie ton compte Riot',
        'C’est là qu’on lit tes parties. On te demande jamais ton mot de passe.',
      ],
      ['Tire ton équipe', 'Cinq champions au pif. Tu joues qu’avec eux.'],
      ['Joue une partie', 'Le résultat tombe tout seul sur ta page.'],
    ],
    link: 'Lier mon compte',
    draw: 'Commencer un run',
  },
  home: {
    current: 'Ton run en cours',
    since: 'Pendant que t’étais pas là',
    nothing: 'Aucune nouvelle partie',
    results: (wins: number, losses: number) =>
      [
        wins && `${wins} victoire${s(wins)}`,
        losses && `${losses} défaite${s(losses)}`,
      ]
        .filter(Boolean)
        .join(' et '),
    danger: (name: string, n: number) =>
      `${name} est à ${n} de loyauté, à sortir vite`,
    see: (name: string) => `Voir le run ${name}`,
    friends: 'Derniers runs',
    idleTitle: 'Aucun run en cours',
    idleText: 'Cinq champions au pif n’attendent que toi.',
  },
  runs: {
    title: 'Mes runs',
    active: 'En cours',
    done: 'Terminés',
    started: (day: string) => `Commencé le ${day}`,
    ended: (day: string) => `Fini le ${day}`,
    by: (name: string) => `Run de ${name}`,
    noGame: 'Aucune partie pour l’instant',
    emptyTitle: 'Pas encore d’équipe',
    emptyText:
      'Lance un run : on te file cinq champions au pif, tu les gardes en vie le plus longtemps possible.',
    doneText: 'Tes vieux runs atterriront ici, avec le score et les morts.',
  },
  groups: {
    title: 'Mes groupes',
    empty: 'Aucun groupe',
    emptyText: 'Crée un groupe, envoie le lien et comparez vos runs.',
    create: 'Créer un groupe',
    name: 'Nom du groupe',
    summary: (members: number, runs: number) =>
      `${members} joueur${s(members)}, ${runs} run${s(runs)}`,
    rule: 'Qui a le plus de victoires est devant. Égalité : les captures.',
    count: (n: number) => `${n} run${s(n)}.`,
    opens: 'Le classement démarre au deuxième.',
    organizer: (name: string) => `Organisé par ${name}`,
    columns: {
      rank: 'Place',
      player: 'Joueur',
      run: 'Run',
      wins: 'Victoires',
      captures: 'Captures',
      alive: 'Vivants',
      status: 'Statut',
    },
    free: 'Slot libre',
    tie: (first: string, second: string) => `${first} passe devant ${second}`,
    tieText: 'Autant de victoires, mais plus de captures.',
    alone: 'T’es premier. T’es aussi tout seul.',
    aloneText: 'Balance ce lien aux potes. Chacun ramène son run.',
    activity: 'Dernières actions',
    noActivity: 'Calme plat',
    noActivityText: 'Les captures et les morts du groupe tombent ici.',
    invite: 'Inviter',
    inviteLink: 'Lien d’invitation',
    until: (day: string) => `Valable jusqu’au ${day}.`,
    expired: 'Lien expiré',
    renew: 'Créer un nouveau lien',
    renewText: 'L’ancien lien ne marchera plus.',
    renewed: 'Nouveau lien prêt',
    manage: 'Gérer le groupe',
    rename: 'Renommer',
    renamed: 'Groupe renommé',
    nameError: 'Il lui faut un nom',
    visibilitySaved: 'Visibilité changée',
    visibility: 'Visibilité',
    privateText: 'Sur invitation.',
    publicText: 'Lisible par lien, sans compte.',
    players: 'Joueurs',
    remove: 'Retirer',
    removeAsk: (name: string) => `Retirer ${name} ?`,
    removeText:
      'Son run continue, mais sort du classement. Le lien d’invitation change aussi.',
    leave: 'Quitter le groupe',
    leaveAsk: 'Quitter le groupe ?',
    leaveText: 'Ton run continue, mais il ne sera plus dans le classement.',
    leaveAction: 'Quitter',
    delete: 'Supprimer le groupe',
    deleteText: (n: number) =>
      n > 1
        ? `Le classement disparaît pour les ${n} joueurs. Leurs runs continuent.`
        : 'Le classement disparaît. Les runs continuent.',
    deleteAsk: 'Supprimer le groupe ?',
    deleteWarning: (name: string, n: number) =>
      n > 1
        ? `${name} sera supprimé définitivement pour les ${n} joueurs. Leurs runs continuent, sans classement.`
        : `${name} sera supprimé définitivement. Les runs continuent, sans classement.`,
    deleteAction: 'Supprimer',
    deleted: 'Groupe supprimé',
    shared: 'Même départ pour tous',
    sharedLabel: 'Tirer un départ commun',
    sharedHint:
      'Les prochains runs du groupe commencent avec les mêmes champions.',
    sharedText:
      'Les prochains runs du groupe partent avec eux. En mono-rôle, c’est le même tirage, limité au rôle.',
    redraw: 'Refaire le tirage',
    drawn: 'Départ commun tiré',
    undrawn: 'Chacun son tirage',
    act: {
      captured: (who: string, name: string) => `${who} a capturé ${name}`,
      died: (who: string, name: string) => `${who} a perdu ${name}`,
      linked: (who: string, name: string) =>
        `${who} a perdu ${name}, lié à un mort`,
      over: (who: string, name: string) =>
        `${who} a perdu ${name}, run terminé`,
      left: (who: string, name: string) => `${who} a laissé partir ${name}`,
      win: (who: string, name: string) =>
        `${who} a gagné avec ${name}, sans capture`,
    },
  },
  create: {
    title: 'Commencer un run',
    name: 'Nom du run',
    nameHint: '32 caractères max.',
    nameError: 'Donne un nom à ton run',
    accounts: 'Comptes Riot engagés',
    accountsError: 'Choisis au moins un compte',
    queues: 'Files comptées',
    queuesError: 'Choisis au moins une file',
    queue: { 420: 'SoloQ', 440: 'Flex', 400: 'Normale draft' } as Record<
      number,
      string
    >,
    or: ' ou ',
    capture: 'Dans la roulette, tu veux',
    kill: 'Tes kills',
    killText: 'Tes kills, rien d’autre.',
    assist: 'Kills et assists',
    assistText: 'Mieux si tu main support.',
    visibility: 'Qui voit ton run',
    publicText: 'Tous ceux qui ont le lien.',
    privateText: 'Toi et ton groupe.',
    group: 'Groupe, si tu en as un',
    noGroup: 'Aucun groupe',
    sharedGroup: 'Même départ pour tous : tu prends les champions du groupe.',
    recapTeam: (n: number) =>
      `On te file ${n} champions au hasard. Tu joues avec ça, même les pires.`,
    fixed: 'Après ça, plus moyen de changer',
    fixedText: 'Vérifie bien avant de lancer le tirage.',
    draw: 'Tirer mon équipe',
    recap: 'Les règles vite fait',
    noAccount: 'Il te faut un compte Riot',
    noAccountText:
      'C’est là qu’on va lire tes parties. Deux minutes et c’est plié.',
  },
  steps: [
    [
      'Une équipe au pif',
      'On te file cinq champions au hasard. Tu joues avec ça, même les pires.',
    ],
    [
      'Tu gagnes, ça tourne',
      'Y a peut-être une roulette cachée dans la partie. Si oui, tu repars avec un champion que tu as tué.',
    ],
    [
      'Tu perds, il est mort',
      'Le champion que tu jouais sort du run. Pas de rez.',
    ],
    [
      'Plus personne, GG',
      'Le run s’arrête là. Il te reste ton score, et la honte.',
    ],
  ],
  draw: {
    ready: 'Prêt ?',
    yours: (name: string) => `${name}, solide`,
    left: (n: number) =>
      `Encore ${['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'][n] ?? n}`,
    done: 'Voici ton équipe',
    count: (n: number, total: number) => `${n} champion${s(n)} sur ${total}`,
    luck: 'Bonne chance, ils vont en avoir besoin.',
    skip: 'Passer l’animation',
    see: 'Voir mon run',
  },
  run: {
    upToDate: (ago: string) => `À jour, ${ago.toLowerCase()}`,
    never: 'Pas encore lu',
    down: (time: string) =>
      `Riot ne répond pas, dernière lecture à ${time}. Panique pas, tes parties sont gardées.`,
    downNever: 'Riot ne répond pas',
    share: 'Partager',
    shared: 'Lien copié',
    lastGame: 'Dernière partie',
    team: 'Équipe',
    games: 'Parties',
    all: (n: number) => `Voir les ${n} parties`,
    columns: {
      result: 'Résultat',
      champion: 'Champion',
      score: 'Score',
      duration: 'Durée',
      effect: 'Conséquence',
      date: 'Date',
    },
    noGame: 'Aucune partie',
    noGameText: 'La première arrive ici juste après le nexus.',
    rules: 'Relire les règles',
    over: (name: string) => `GG ${name}, run terminé`,
    bye: (name: string) => `Adieu ${name}`,
    lastStanding: (name: string) => `Dernière mort : ${name}.`,
    image: 'Enregistrer l’image',
    restart: 'Recommencer',
    lastFallen: 'Dernier tombé',
    atGame: (name: string, n: number) => `${name}, partie ${n}`,
    mostPlayed: 'Le plus joué',
    longest: 'Plus longue survie',
    longestValue: (name: string, n: number) => `${name}, ${n} partie${s(n)}`,
    rank: (n: number) => (n === 1 ? '1er du groupe' : `${n}e du groupe`),
    fallen: 'Ils sont morts pour toi',
    seeStats: 'Voir les stats',
    summary: (games: number, fallen: number) =>
      `${games} partie${s(games)}, ${fallen} champion${s(fallen)} tombé${s(fallen)}`,
  },
  tabs: {
    label: 'Sections du run',
    team: 'Équipe',
    route: 'Parcours',
    stats: 'Stats',
    storage: 'Stockage',
  },
  route: {
    game: (n: number) => `Partie ${n}`,
    of: (n: number) => `sur ${n}`,
    cs: (n: number) => `${n} CS`,
    alive: (n: number) => `${n} en vie après ça`,
    toPlay: 'À jouer',
    fog: 'Derrière, c’est le brouillard. Joue-la et il se lève.',
    team: 'Ton équipe pour y aller',
    previous: 'Partie d’avant',
    next: 'Partie d’après',
    replay: 'Rejouer le run',
    drag: 'Glisse, clique une étape ou joue avec les flèches, jusqu’au brouillard.',
    swipe: 'Glisse vers la gauche pour avancer, jusqu’au brouillard.',
    scene: 'La route du run, une étape par partie',
  },
  roulette: {
    waiting: 'Ta roulette t’attend',
    inside: (n: number) => `${n} champion${s(n)} dedans`,
    noRush: 'Elle bouge pas. Tu la lances quand tu veux.',
    spin: 'Lancer la roulette',
    empty: 'Roulette vide',
    noKill: 'Zéro kill, personne dedans',
    nobodyNew: 'Personne de nouveau dedans',
    tryAssists: 'Active les assists au prochain run si tu main support.',
    lost: 'Roulette ratée',
    lostText: 'Elle était cachée dans celle-là. Double peine, ça arrive.',
    none: 'Pas de roulette',
    next: 'Peut-être la prochaine',
    stillCounts: 'La victoire compte quand même.',
    from: (name: string, n: number) => `Victoire avec ${name}, partie ${n}`,
    title: 'Fais tourner',
    kills: (n: number) =>
      `Tu as tué ces ${n} champions. Un seul vient avec toi.`,
    assists: (n: number) =>
      `Tu as tué ou assist ces ${n} champions. Un seul vient avec toi.`,
    spinning: 'Ça tourne',
    list: 'Dans la roulette',
    killCount: (n: number) => (n ? `${n} kill${s(n)}` : 'Assist'),
    fell: 'Tombé',
    yours: (name: string) => `${name} est à toi`,
    toStorage: (name: string) =>
      `Ton équipe est pleine, ${name} file au stockage.`,
    toTeam: 'Et ça rentre direct dans l’équipe.',
    seeStorage: 'Voir le stockage',
    swap: 'L’échanger direct',
    seeTeam: 'Voir mon équipe',
    again: 'Revoir la roulette',
    single: 'Suspense insoutenable',
    singleText: (name: string) =>
      `Il n’y a ${que(name)} dedans. On va pas faire tourner pour rien, c’est pour toi.`,
    notYet: 'Pas encore lancée',
    calm: 'Pas d’animation sur ton appareil, on te donne le résultat direct.',
  },
  storage: {
    title: 'Stockage',
    team: (n: number) => `Équipe ${n}/5`,
    paused: 'Jauges en pause',
    hardcore: 'Hardcore : la loyauté baisse aussi',
    hardcoreRule:
      'Hardcore : au stockage, un champion perd 1 de loyauté à chaque partie. À 0, il se casse.',
    pausedOne: 'En pause',
    pausedText: 'Jauges en pause tant qu’ils y sont.',
    free: 'Vide. Il reste un slot dans l’équipe : le prochain champion y va direct.',
    none: 'Rien en stock. Au sixième champion, ça se remplit.',
    rule: 'Au stockage, un champion perd rien : ni loyauté, ni énergie. Mais tu peux pas le jouer.',
    idle: 'Glisse un champion sur un autre pour échanger. Ou touche l’un, puis l’autre.',
    freed: 'Un slot est libre. Tu rentres qui ?',
    pick: (name: string) => `${name} : touche celui avec qui l’échanger.`,
    drop: 'Lâche-le sur un champion ou un slot libre.',
    both: (enters: string, leaves: string) =>
      `${enters} rentre, ${leaves} au stockage.`,
    enters: (name: string) => `${name} rentre dans l’équipe.`,
    leaves: (name: string) => `${name} au stockage. Il reste un slot libre.`,
    order: (a: string, b: string) => `${a} et ${b} changent de place.`,
    last: 'Garde au moins un champion dans l’équipe.',
    undone: 'Comme avant.',
    slot: 'Slot libre',
  },
  stats: {
    winrate: 'Winrate',
    record: (wins: number, losses: number) => `${wins} V, ${losses} D`,
    kda: 'KDA',
    streak: 'Win streak',
    best: (n: number) => `Record du run : ${n}`,
    roulettes: 'Roulettes',
    missed: (n: number, name: string) =>
      n === 1 ? `Une ratée, merci ${name}` : `${n} ratées, merci ${name}`,
    noMiss: 'Aucune ratée',
    noRoulette: 'Pas encore vue',
    byGame: 'Partie par partie',
    kills: 'Kills',
    assists: 'Assists',
    gameBar: (n: number, name: string, result: string, score: string) =>
      `Partie ${n}, ${name}, ${result}, ${score}`,
    champions: 'Tes champions',
    columns: {
      champion: 'Champion',
      games: 'Parties',
      winrate: 'Winrate',
      average: 'K / D / A en moyenne',
      kda: 'KDA',
      cs: 'CS par min',
      duration: 'Durée',
    },
    awards: 'Les awards',
    mvp: 'Le MVP',
    mvpText: (kda: string, losses: number) =>
      losses
        ? `${kda} de KDA, ${losses} défaite${s(losses)}.`
        : `${kda} de KDA, zéro défaite.`,
    carry: 'Le carry',
    carryText: (kills: number, dead: boolean) =>
      `${kills} kill${s(kills)} en une partie.${dead ? ' Repose en paix.' : ''}`,
    dud: 'Le boulet',
    dudText: (n: number) => `${n} parties dans l’équipe, jamais joué.`,
    alive: 'En vie',
    aliveText: (from: number, to: number, games: number) =>
      `De ${from} à ${to} vivant${s(to)} en ${games} partie${s(games)}`,
    start: 'Départ',
    game: (n: number) => `Partie ${n}`,
    hours: 'Tes horaires',
    slots: ['Avant 21 h', '21 h à 23 h', 'Après 23 h'],
    sleep: (name: string) => `Ta partie de nuit a tué ${name}. Va dormir.`,
    nemesis: 'Ils t’ont fumé',
    killedYou: (n: number) => `t’a tué ${n} fois`,
    past: 'Contre tes vieux runs',
    ongoing: 'en cours',
    toBeat: (n: number, run: string) =>
      `Encore ${n} victoire${s(n)} pour battre ${run}, ton record.`,
    isRecord: 'C’est ton record.',
    misc: 'En vrac',
    time: 'Temps de jeu',
    duration: (hours: number, minutes: number) =>
      hours
        ? `${hours} h ${String(minutes).padStart(2, '0')}`
        : `${minutes} min`,
    maxKills: 'Max kills',
    cs: 'CS par minute',
    maxDeaths: 'Max morts',
    emptyTitle: 'Rien à compter',
    emptyText: 'Joue une partie et les stats tombent ici.',
  },
  invite: {
    invites: (name: string) => `${name} t’invite dans son groupe`,
    members: (names: string[], others: number) =>
      others > 0
        ? `${names.join(', ')} et ${others} autre${s(others)}`
        : names.join(', '),
    text: 'Tu perds, ton champion meurt. Celui qui a le plus de victoires gagne.',
    which: 'Avec quel run ?',
    shared:
      'Rejoins, puis commence un run dans ce groupe : vous aurez tous les mêmes champions.',
    none: 'Je commencerai un run plus tard',
    join: 'Rejoindre',
    joined: 'Bienvenue dans le groupe',
    signIn: 'Connecte-toi pour rejoindre',
    back: 'On te ramène ici juste après.',
    need: 'Il te faut un compte Riot',
    needText: 'Deux minutes et c’est plié. On garde l’invitation.',
    link: 'Lier un compte',
    already: 'Tu fais déjà partie du groupe',
    see: 'Voir le groupe',
    expired: 'Cette invitation a expiré',
    ask: (name: string) => `Demande un autre lien à ${name}.`,
    home: 'Retour à l’accueil',
  },
  rules: {
    title: 'Règles',
    summary: 'Sommaire',
    sections: [
      [
        'L’équipe',
        'On te tire cinq champions au pif. C’est ton équipe, tu joues qu’avec elle, dans les files que tu as choisies au début.',
      ],
      [
        'La roulette',
        'Des roulettes sont cachées au hasard dans tes parties. Rien l’annonce, tu le sais qu’à la fin, donc joue chaque game à fond. Tu gagnes et y en avait une : elle tourne avec les champions que tu as tués dans la partie. Avec l’option assists, ceux que tu as aidé à tuer sont dedans aussi. Elle s’arrête sur un, il est à toi.',
      ],
      [
        'Le stockage',
        'Ton équipe, c’est cinq champions max. Les autres vont au stockage, jauges en pause. Entre deux parties, tu échanges comme tu veux : tu glisses un champion sur un autre. Un échange fait pendant une partie compte pour la suivante.',
      ],
      ['La mort', 'Tu perds : le champion que tu jouais meurt. Pas de rez.'],
      [
        'La loyauté',
        'Chaque champion de l’équipe part à 10. Il perd 1 quand tu joues quelqu’un d’autre et remonte à 10 quand tu le joues. À 0, il se casse pour de bon.',
      ],
      [
        'L’énergie',
        'Chaque champion part à 5. Il perd 1 à chaque partie jouée et remonte à 5 quand tu joues quelqu’un d’autre. À 0, il est lock pendant 2 parties.',
      ],
      [
        'La fin',
        'Plus personne en vie, équipe et stockage compris : run terminé. Ton score, c’est tes victoires, puis tes captures.',
      ],
      [
        'Les réglages',
        'Avant le tirage, tu peux changer le nombre de champions au départ, les points de loyauté et les points d’énergie. Après, c’est figé. Ce qui change est écrit à côté du nom du run.',
      ],
      [
        'Mono-rôle',
        'Tu choisis un rôle. Ton départ et tes roulettes donnent que des champions qui s’y jouent. Tu tues personne de ce rôle : roulette vide.',
      ],
      [
        'Hardcore',
        'Tu perds avec un champion hors équipe ou lock : deux vivants meurent au lieu d’un. Et le stockage protège plus rien, la loyauté y baisse de 1 à chaque partie.',
      ],
      [
        'Soul Link',
        'Un run à deux. Vos champions de départ sont liés par paires, chacun joue ses parties de son côté. Quand l’un meurt ou s’en va, celui qui lui est lié tombe aussi. S’il est en pleine partie, il la finit d’abord. Une capture se lie à la prochaine capture de ton partenaire ; en attendant, elle risque rien. Ton run s’arrête quand toi, tu n’as plus personne.',
      ],
      [
        'Même départ pour tous',
        'Dans un groupe, l’organisateur peut tirer un départ commun. Les runs commencés ensuite dans ce groupe partent avec les mêmes champions. Ceux déjà en cours changent pas.',
      ],
    ],
    loyaltyExample: 'Exemple, la loyauté de Yasuo',
    energyExample: 'Exemple, l’énergie d’Ahri',
    play: (n: number, name: string) => `Partie ${n}, tu joues ${name}`,
    locks: (n: number) => `Partie ${n}, c’est lock`,
    waits: (n: number, name: string) => `Partie ${n}, ${name} attend`,
    returns: (n: number, name: string) => `Partie ${n}, ${name} revient`,
    questions: 'Questions courantes',
    answers: [
      [
        'La roulette est truquée ?',
        'Non. Ton champion est tiré avant qu’elle tourne. Les faux arrêts et les retours en arrière, c’est juste pour ton cœur.',
      ],
      [
        'Je peux savoir quelle partie a une roulette ?',
        'Non, personne. C’est tiré au hasard et tu le découvres à la fin. Si tu perds, on te dit aussi ce que tu as raté.',
      ],
      ['Et un remake ?', 'Ça compte pas. Aucune jauge ne bouge.'],
      [
        'On m’a ban mon champion ?',
        'Prends-en un autre dans l’équipe. Celui qui est ban perd 1 de loyauté, comme d’hab.',
      ],
      [
        'Je gagne avec zéro kill ?',
        'La victoire compte, mais la roulette est vide. Personne à récupérer.',
      ],
      [
        'Je joue un champion hors équipe ?',
        'Tu gagnes : rien. Tu perds : un de tes vivants meurt au pif, équipe et stockage compris. Dans les deux cas, ton équipe perd 1 de loyauté.',
      ],
      [
        'Il m’en reste qu’un ?',
        'Son énergie est coupée, il peut enchaîner sans jamais être lock.',
      ],
      [
        'J’ai des smurfs ?',
        'Toutes les parties des comptes que tu as mis dans le run comptent, dans l’ordre.',
      ],
    ],
  },
  discord: {
    ...common.discord,
    text: 'Les moments forts du run, direct dans votre salon.',
    goesOn: 'Le run continue normalement.',
    death: 'Un champion meurt',
    over: 'Le run est fini',
    capture: 'Un champion est capturé',
    quiet: 'Rien entre minuit et 9 h : on garde les messages pour le matin.',
  },
  problems: {
    missing: 'Cette page est partie',
    missingText:
      'Loyauté à zéro, sûrement. Elle reviendra pas, mais tes runs sont toujours là.',
    private: 'Cette page est privée',
    privateText:
      'Seuls son propriétaire et son groupe peuvent la voir. Demande un lien d’invitation.',
    broken: 'On a cassé quelque chose',
    brokenText:
      'La panne vient de chez nous. Tes parties sont enregistrées, réessaie dans un instant.',
  },
}

export type Dictionary = typeof fr

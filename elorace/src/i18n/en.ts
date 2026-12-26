import { en as commonEn } from '@zychid/ui/site/texts'

import type { Dictionary } from './fr'

const s = (count: number) => (count === 1 ? '' : 's')
const NUMBERS = [
  '',
  '',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
]
const pad = (value: number) => String(value).padStart(2, '0')
const ordinal = (n: number) => {
  const teen = n % 100 > 10 && n % 100 < 14
  return `${n}${(!teen && ['', 'st', 'nd', 'rd'][n % 10]) || 'th'}`
}

const common = commonEn('Elorace')

export const en: Dictionary = {
  ...common,
  errors: {
    ...common.errors,
    defi: 'Only the organiser can do that.',
    'defi-lance': 'The challenge has started: these rules are locked.',
    'defi-fini': 'This challenge is over.',
    'defi-plein': 'This challenge is full: 50 players is the limit.',
    'trop-de-defis': 'Ten challenges at once is the limit.',
    dates: 'The end must come after the start, and after now.',
    'trop-long': 'One year is the limit.',
    compte: 'Pick at least one of your Riot accounts.',
  },
  nav: {
    ...common.nav,
    challenges: 'My challenges',
    create: 'Create a challenge',
    how: 'How it works',
    questions: 'Questions',
  },
  status: { upcoming: 'Upcoming', active: 'Ongoing', done: 'Finished' },
  time: {
    left: (days, hours, minutes) =>
      days > 0
        ? `${days}d ${pad(hours)}h`
        : hours > 0
          ? `${hours}h ${pad(minutes)}`
          : `${minutes} min`,
    still: (left) => `${left} left`,
    stillDays: (days) => (days > 0 ? `${days} day${s(days)} left` : 'Last day'),
    startsIn: (days) =>
      days > 0 ? `Starts in ${days} day${s(days)}` : 'Starts today',
    starts: (date, time) => `Starts ${date} at ${time}`,
    since: (date) => `Since ${date}`,
    range: (from, to) => `${from} to ${to}`,
  },
  place: ordinal,
  unplaced: 'Unranked',
  mine: (text) => `Me, ${text}`,
  lp: (n) => `${n} LP`,
  minutes: (n) => `${n} min`,
  players: (n) => `${n} player${s(n)}`,
  games: (n) => `${n} game${s(n)}`,
  days: (n) => `${n} day${s(n)}`,
  win: 'Win',
  loss: 'Loss',

  duel: {
    behind: 'to catch up',
    ahead: 'ahead',
    watch: 'apart',
    tie: 'Tied',
  },
  card: {
    place: 'my place',
    behind: (gap, name) => `${gap} LP behind ${name}`,
    ahead: (gap, name) => `${gap} LP ahead of ${name}`,
    tie: (name) => `Tied with ${name}`,
    outOf: (n) => `out of ${n}`,
    unranked: 'Not ranked yet',
    leader: (name) => `${name} is leading`,
    winner: (name) => `${name} won`,
    nobody: 'Nobody is ranked',
    entered: 'You’re in',
    favourite: (name) => `Add ${name} to favourites`,
  },

  table: {
    place: 'Place',
    player: 'Player',
    move: 'Movement',
    rank: 'Rank',
    start: 'Starting rank',
    gain: 'Progress',
    record: 'Record',
    games: (max) => `Games of ${max}`,
    mains: 'Most played',
    stable: 'Steady',
    up: (n) => `Up ${n}`,
    down: (n) => `Down ${n}`,
    final: 'Final',
    fire: (n) => `${n}-win streak`,
    winrate: (value) => `${value} winrate`,
    full: 'Limit reached',
    placements: (n) => `${n} game${s(n)} to play`,
    noGame: 'No games',
    atStart: 'At the start',
    recordOf: 'record',
    gamesOf: (max) => `games of ${max}`,
    streakOf: 'current streak',
    streak: (n) =>
      n >= 0 ? `${n} win${s(n)}` : `${-n} loss${n < -1 ? 'es' : ''}`,
    see: 'See the player',
  },

  landing: {
    title: ['Finish', 'ahead'],
    text: 'The climb race between friends, on LoL. Set the dates, drop the link, and find out who’s really hardstuck.',
    providers: 'Sign in with Discord or Google',
    example: 'Sample challenge, ongoing',
    stepsTitle: 'Three clicks and you’re off',
    stepsText: 'No more Google Sheets and op.gg screenshots on Discord.',
    steps: [
      [
        'Invite',
        'Create your challenge and send the link. Friends join with their Riot account.',
      ],
      ['Play', 'Queue ranked as usual. We fetch everything, you do nothing.'],
      ['Climb', 'It moves after every game, until the last day. No tilting.'],
    ],
    curveTitle: 'See who’s climbing',
    curveText: 'The curve shows everything. Even your 3 a.m. tilt session.',
    waysTitle: 'Two ways to win',
    waysText: 'You pick when you create the challenge. Then it’s locked.',
    final: 'The best rank at the end wins. Perfect if you share the same elo.',
    progress: 'Whoever gains the most LP wins. A Bronze can beat a Diamond.',
    statsTitle: 'Stats made for trash talk',
    statsText:
      'Who carries, who feeds, who plays at 4 a.m. It’s all there, with names.',
    questionsTitle: 'You’re wondering',
    questions: [
      [
        'Do I have to enter my results?',
        'No, we read your rank and your ranked games on our own.',
      ],
      [
        'Do you want my Riot password?',
        'Never. You change your profile icon, which proves the account is yours.',
      ],
      ['What if we finish tied?', 'Winrate decides.'],
      [
        'So the biggest no-life wins?',
        'You set a maximum number of games. Past that, they don’t count.',
      ],
      [
        'I’m unranked, can I join?',
        'Yes. You enter the ranking after your placements.',
      ],
    ],
    end: 'Who will finish highest?',
  },

  home: {
    see: 'See the challenge',
    active: 'My ongoing challenges',
    soon: 'Coming soon',
  },
  first: {
    title: (name) => `Welcome ${name}`,
    text: 'It takes two to race. Find someone to farm.',
    rival: 'Your rival',
    rivalText: 'They have no idea what’s coming',
    ready: 'Ready to climb',
    link: 'Link my account',
    steps: [
      [
        'Link your Riot account',
        'We read your rank and your ranked games. We never ask for your password.',
      ],
      ['Create a challenge', 'Dates, a number of games, and how to win.'],
      ['Bring your friends', 'One link to drop on Discord, and you’re set.'],
    ],
  },

  list: {
    title: 'My challenges',
    tabs: {
      active: 'Ongoing',
      upcoming: 'Upcoming',
      done: 'Finished',
      favourites: 'Favourites',
    },
    empty: {
      active: [
        'No ongoing challenge',
        'Start one and send the link to your friends.',
        'Create a challenge',
      ],
      upcoming: [
        'Nothing planned',
        'Pick a date, it gives everyone time to sign up.',
        'Plan a challenge',
      ],
      done: [
        'No finished challenge',
        'Your past challenges and their rankings will land here.',
        'See my ongoing challenges',
      ],
      favourites: [
        'No favourites',
        'Star a challenge and it lands here.',
        'See my ongoing challenges',
      ],
    },
    none: 'Nobody on the starting line',
    noneText: 'Create your first challenge, or ask a friend for a link.',
    haveLink: 'I have a link',
    paste: 'Paste the link you got',
    pasteError: 'This is not an Elorace invitation link',
    open: 'Open',
  },

  form: {
    create: 'Create a challenge',
    edit: 'Edit the challenge',
    name: 'Challenge name',
    nameHint: '32 characters max.',
    nameError: 'Give it a name',
    game: 'Game',
    gameHint: 'The only one for now.',
    start: 'Start',
    end: 'End',
    zone: (zone) => `Your local time (${zone}). Each player sees their own.`,
    startError: 'The date is missing',
    endError: 'The end is before the start',
    endPast: 'This date has already passed',
    max: 'Maximum number of games',
    maxHint: 'For each account. Past that, they don’t count.',
    maxError: 'Between 1 and 1000',
    accounts: 'With which account?',
    accountsHint:
      'Several accounts? Each gets its own line in the ranking, under your nickname.',
    accountsError: 'Pick at least one account',
    rankBy: 'How to win',
    final: 'Final rank',
    finalText: 'The best rank at the end wins. No matter where you start.',
    progress: 'Progress',
    progressText: 'Whoever gains the most LP wins. Even an Iron has a shot.',
    tie: 'If tied, winrate decides.',
    who: 'Who sees the challenge',
    public: 'Public',
    publicText: 'Everyone.',
    private: 'Private',
    privateText: 'Only the players.',
    submit: 'Create the challenge',
    save: 'Save',
    saved: 'Challenge saved',
    after: 'What’s next?',
    afterText:
      'You get a link to drop on Discord. Everyone signs up with their Riot account, and it starts on the date you set.',
    afterRules:
      'Once it starts, the start date, the number of games and the way to win are locked.',
    started: (date) => `The challenge started on ${date}`,
    startedText:
      'No changing the rules mid-game. The name, the end and the visibility, sure.',
    locked: 'Locked since the start.',
    noAccount: 'You need a Riot account',
    noAccountText:
      'You take part in your own challenge, so we read your rank too.',
  },
  created: {
    note: 'Challenge created',
    title: 'Bring people in',
    text: (name, days) =>
      days > 0
        ? `${name} starts in ${days} day${s(days)}.`
        : `${name} starts today.`,
    started: (name) => `${name} has already started.`,
  },

  invite: {
    invites: (name) => `${name} invites you to a challenge`,
    max: 'games at most',
    queue: 'queue that counts',
    dates: 'of racing',
    members: (names, others) =>
      others > 0
        ? `${names.join(', ')} and ${others} other${s(others)}`
        : names.join(names.length === 2 ? ' and ' : ', '),
    final: 'The best rank at the end wins.',
    progress: 'Whoever gains the most LP wins.',
    late: 'The challenge has started: your games count from now on.',
    join: 'Join',
    joined: 'You’re in the race',
    signIn: 'Sign in to join',
    back: 'You’ll come right back here.',
    need: 'You need a Riot account',
    needText: 'Two minutes, and you’ll come right back here.',
    already: 'You’re already in',
    see: 'See the challenge',
    over: 'This challenge is over',
    overText: 'Too late for this one. Start another?',
    expired: 'This invitation has expired',
    ask: (name) => `Ask ${name} for a new link.`,
  },

  challenge: {
    tabsLabel: 'Challenge sections',
    ranking: 'Ranking',
    stats: 'Stats',
    versus: 'Head-to-head',
    share: 'Share',
    shared: 'Link copied',
    invite: 'Invite',
    inviteSomeone: 'Invite someone',
    manage: 'Manage',
    max: (n) => `${n} game${s(n)} at most`,
    final: 'Ranked by final rank',
    progress: 'Ranked by progress',
    upToDate: (ago) => `Up to date, ${ago}`,
    never: 'Not read yet',
    refresh: 'Refresh',
    reading: 'Reading…',
    down: 'Riot is not answering',
    downText: (time) => `Last read at ${time}. It may have moved since.`,
    downNever: 'We’ll try again on our own in a few minutes.',
    leave: 'Leave the challenge',
    leaveAsk: 'Leave the challenge?',
    leaveText:
      'Your games drop out of the ranking. You can come back with an invitation.',
    left: 'You left the challenge',
    before: 'Before the start',
    entered: (n) => `${n} signed up`,
    alone: 'You’re alone at the start',
    aloneText:
      'It takes at least two to race. Drop the link, one click and they’re in.',
    moreText: 'There’s room left. Drop the link, one click and they’re in.',
    slot: 'Open slot',
    inviteLink: 'Invitation link',
    go: 'Off we go',
    goText: 'Nobody has played yet. First win, first blood.',
    winner: 'Winner',
    winners: 'Tied',
    winnerText: (rank, gain, games) =>
      `${rank}, ${gain} LP in ${games} game${s(games)}`,
    noWinner: 'Nobody finished ranked',
    noWinnerText: 'No rank, no winner. Go again?',
    again: 'Start another challenge',
    curve: 'Rank curve',
    curveOf: (names) => `Rank curve of ${names}`,
    curveEmpty: 'Curves start with the first ranked game',
    curveHint: 'Tap a player to follow their curve.',
    last: 'Latest games',
    noGames: 'No games',
    noGamesText: 'Every ranked game lands here, with the LP won or lost.',
    unranked: (names, many) =>
      many
        ? `${names} haven’t finished their placements. They enter the ranking once they have a rank.`
        : `${names} hasn’t finished their placements. They enter the ranking once they have a rank.`,
    full: (name, n) => `${name} has played all ${n} game${s(n)}`,
    fullText: 'Their rank is locked until the end. The rest is just for fun.',
    tie: (a, b) => `${a} and ${b} are tied`,
    tieFinal: 'Same rank, same LP.',
    tieProgress: 'Same LP gained.',
    tieBroken: (a, winA, b, winB) =>
      `${a} goes ahead on winrate: ${winA} against ${winB} for ${b}.`,
    tiePerfect: 'Same winrate too: they share the place.',
  },

  player: {
    of: (place, n) => `${place} out of ${n}`,
    atStart: (place) => `${place} at the start`,
    close: 'Close',
    back: 'Back to the challenge',
    now: 'Now',
    start: 'At the start',
    best: 'Highest',
    gained: 'LP gained',
    curve: 'Their curve',
    noCurve: 'No curve',
    noCurveMine: 'It starts with your first ranked game of the challenge.',
    noCurveText: 'It starts with their first ranked game of the challenge.',
    champions: 'Champions played',
    noChampions: 'Who do they main? We’ll soon know',
    noChampionsMine: 'Who do you main? We’ll soon know',
    winrate: 'Winrate',
    games: 'Their games',
    allGames: (n) => `See all ${n} games`,
    placements: (n) => `${n} of 5 placement games`,
    placementsText: (n) => `${n} more and they get a rank.`,
    see: 'View',
    accounts: (n) => (n > 1 ? 'Accounts in play' : 'Account in play'),
  },

  manage: {
    back: 'Back to the challenge',
    title: 'Manage the race',
    players: 'Players',
    organiser: 'Organiser',
    remove: 'Remove',
    removeWho: (name) => `Remove ${name}`,
    removeAsk: (name) => `Remove ${name}?`,
    removeText:
      'Their games drop out of the ranking. The old link stops working: they’ll need a new one to come back.',
    empty: 'Nobody here',
    emptyText: 'Drop the link, one click and they’re in.',
    invite: 'Invitation',
    renew: 'Create a new link',
    renewText: 'If you make a new one, the old one is dead.',
    renewed: 'New link ready',
    expired: 'This link has expired. Create a new one.',
    rules: 'Challenge rules',
    rulesBefore: 'Everything can still change until the start.',
    rulesText: 'You can still change the name, the end and the visibility.',
    edit: 'Edit the challenge',
    delete: 'Delete the challenge',
    deleteText: (n) =>
      n > 1
        ? `The ranking and stats disappear for all ${n} players.`
        : 'The ranking and stats disappear.',
    deleteAsk: 'Delete the challenge?',
    deleteWarning: (name, n) =>
      n > 1
        ? `The ranking of ${name} will be deleted for good for all ${n} players.`
        : `The ranking of ${name} will be deleted for good.`,
    deleteAction: 'Delete',
    deleted: 'Challenge deleted',
    done: 'It’s a wrap',
    doneText: 'No more invitations, no more kicks, no more rule changes.',
    again: 'Run the same challenge again',
  },

  stats: {
    empty: 'Nothing to count',
    emptyText: 'Stats show up with the first ranked game of the challenge.',
    games: (n) =>
      n > 1 ? `Games between the ${NUMBERS[n] ?? n} of you` : 'Games played',
    gamesOf: (n) => `${n} game${s(n)}`,
    winrate: 'Group winrate',
    best: 'Biggest gain',
    bestText: (name) => `${name}, who else`,
    worst: 'Worst game',
    worstText: (name, champion) => `${name} on ${champion}`,
    records: 'The records',
    fire: 'On fire',
    fireText: (n, isOngoing) =>
      `${n} wins in a row${isOngoing ? ', still going' : ''}`,
    comeback: 'The comeback',
    comebackText: (lp, day) => `+${lp} LP on ${day}`,
    noLife: 'No-life',
    noLifeText: (n, weeks) =>
      weeks > 1
        ? `${n} game${s(n)} in ${weeks} weeks`
        : `${n} game${s(n)} in one week`,
    stuck: 'Hardstuck',
    stuckText: (n, rank) => `${n} games, still ${rank}`,
    feeder: 'The feeder',
    feederText: (score, champion) => `${score} on ${champion}`,
    night: 'Night owl',
    nightText: (n) => `${n} game${s(n)} after midnight`,
    daily: 'Your LP, day by day',
    dailyOf: (name) => `${name}’s LP, day by day`,
    taken: 'LP won',
    lost: 'LP lost',
    total: (lp) => `${lp} overall`,
    wins: 'Who wins most',
    half: 'The white line is 50%.',
    hours: 'When do you play?',
    slots: ['Morning', 'Noon', 'Evening', 'Night'],
    picks: 'Challenge picks',
  },

  versus: {
    first: 'Player 1',
    second: 'Player 2',
    score: (a, b) => `${a} to ${b}`,
    onStats: 'on stats',
    empty: 'It takes two',
    emptyText: 'Head-to-head opens once two players have joined.',
    noGames: (name) => `${name} hasn’t played yet`,
    noGamesText: 'Stats show up with their first ranked game.',
    better: 'Better',
    rows: {
      winrate: 'Winrate',
      games: 'Games',
      lp: 'LP per game',
      kda: 'KDA',
      kills: 'Kills per game',
      deaths: 'Deaths per game',
      cs: 'CS per minute',
      vision: 'Vision per minute',
      streak: 'Longest streak',
      tilt: 'Worst tilt',
    },
    losses: (n) => `${n} loss${n === 1 ? '' : 'es'}`,
    mains: (name) => `${name}’s mains`,
    together: 'When you meet',
    togetherOf: 'When they meet',
    against: (n) =>
      n > 1 ? 'games against each other' : 'game against each other',
    even: (n) => `${n} all. When’s the decider?`,
    leads: (name, a, b) => `${name} leads ${a} to ${b}.`,
    never: 'Never met',
    neverText: 'One ranked game against each other and it shows up here.',
    facing: (champion, score) => `Against ${champion}, ${score}`,
  },

  problems: {
    missing: 'This page ragequit',
    missingText:
      'It’s gone, or it never existed. Your challenges are still here.',
    private: 'This challenge is private',
    privateText:
      'Only its players can see it. Ask the organiser for an invitation link.',
    broken: 'We broke something',
    brokenText: 'It’s on us. Your games are saved, try again in a moment.',
  },
}

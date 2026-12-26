import type { ReactNode } from 'react'

import { Avatar, RankCrest, Verified } from '../data'
import type { RiotAccount } from './api'
import { useLanguage } from './language'

const TIERS = {
  fr: {
    IRON: 'Fer',
    BRONZE: 'Bronze',
    SILVER: 'Argent',
    GOLD: 'Or',
    PLATINUM: 'Platine',
    EMERALD: 'Émeraude',
    DIAMOND: 'Diamant',
    MASTER: 'Maître',
    GRANDMASTER: 'Grand Maître',
    CHALLENGER: 'Challenger',
  },
  en: {
    IRON: 'Iron',
    BRONZE: 'Bronze',
    SILVER: 'Silver',
    GOLD: 'Gold',
    PLATINUM: 'Platinum',
    EMERALD: 'Emerald',
    DIAMOND: 'Diamond',
    MASTER: 'Master',
    GRANDMASTER: 'Grandmaster',
    CHALLENGER: 'Challenger',
  },
} as const

/** Noms que les joueurs utilisent, plutôt que les identifiants de Riot. */
const SHORT: Record<string, string> = {
  euw1: 'EUW',
  eun1: 'EUNE',
  tr1: 'TR',
  me1: 'ME',
  na1: 'NA',
  br1: 'BR',
  la1: 'LAN',
  la2: 'LAS',
  jp1: 'JP',
  oc1: 'OCE',
  sg2: 'SEA',
  tw2: 'TW',
  vn2: 'VN',
}

const isTier = (tier: string): tier is keyof (typeof TIERS)['fr'] =>
  tier in TIERS.fr

export type Ranked = Pick<RiotAccount, 'tier' | 'division' | 'leaguePoints'>

export function useRankName() {
  const { t, locale } = useLanguage()
  return ({ tier, division }: Ranked) => {
    if (!(tier && isTier(tier))) {
      return t.account.unranked
    }
    const name = TIERS[locale][tier]
    return ['MASTER', 'GRANDMASTER', 'CHALLENGER'].includes(tier)
      ? name
      : `${name} ${division}`
  }
}

function AccountRank({ tier, division, leaguePoints }: Partial<Ranked>) {
  const rankName = useRankName()
  if (tier === undefined) {
    return null
  }
  const rank = {
    tier,
    division: division ?? null,
    leaguePoints: leaguePoints ?? null,
  }
  return (
    <span className="flex items-center gap-3 max-sm:order-last max-sm:w-full max-sm:pl-[60px]">
      <RankCrest tier={tier} />
      <span className="flex flex-col">
        <span className="num text-[22px] leading-6">{rankName(rank)}</span>
        {rank.leaguePoints !== null && (
          <span className="font-semibold text-muted text-sm">
            {rank.leaguePoints} LP
          </span>
        )}
      </span>
    </span>
  )
}

export function AccountRow({
  account,
  children,
}: {
  /** Sans rang connu, rien ne s'affiche à sa place. */
  account: Partial<Ranked> &
    Pick<RiotAccount, 'gameName' | 'tagLine' | 'region'>
  children?: ReactNode
}) {
  const { t } = useLanguage()
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 bg-surface px-3.5 py-3 sm:flex-nowrap">
      <Avatar name={account.gameName} size={48} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-bold [overflow-wrap:anywhere]">
          {account.gameName}#{account.tagLine}{' '}
          <span className="font-semibold text-muted text-xs uppercase">
            {SHORT[account.region] ?? account.region}
          </span>
        </span>
        <Verified>{t.account.verified}</Verified>
      </div>
      <AccountRank {...account} />
      {children}
    </div>
  )
}

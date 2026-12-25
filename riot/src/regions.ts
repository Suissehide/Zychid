type Cluster = 'europe' | 'americas' | 'asia' | 'sea'

export const REGIONS = {
  euw1: 'europe',
  eun1: 'europe',
  tr1: 'europe',
  ru: 'europe',
  me1: 'europe',
  na1: 'americas',
  br1: 'americas',
  la1: 'americas',
  la2: 'americas',
  kr: 'asia',
  jp1: 'asia',
  oc1: 'sea',
  sg2: 'sea',
  tw2: 'sea',
  vn2: 'sea',
} as const satisfies Record<string, Cluster>

export type Region = keyof typeof REGIONS
export const REGION_IDS = Object.keys(REGIONS) as [Region, ...Region[]]

export const matchCluster = (region: Region): Cluster => REGIONS[region]

/** L'API des comptes n'existe pas pour l'Asie du Sud-Est. */
export const accountCluster = (region: Region) =>
  REGIONS[region] === 'sea' ? 'asia' : REGIONS[region]

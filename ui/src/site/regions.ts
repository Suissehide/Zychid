export const REGIONS = [
  ['euw1', { fr: 'Europe de l’Ouest', en: 'Europe West' }],
  ['eun1', { fr: 'Europe du Nord et de l’Est', en: 'Europe Nordic & East' }],
  ['tr1', { fr: 'Turquie', en: 'Türkiye' }],
  ['ru', { fr: 'Russie', en: 'Russia' }],
  ['me1', { fr: 'Moyen-Orient', en: 'Middle East' }],
  ['na1', { fr: 'Amérique du Nord', en: 'North America' }],
  ['br1', { fr: 'Brésil', en: 'Brazil' }],
  ['la1', { fr: 'Amérique latine Nord', en: 'Latin America North' }],
  ['la2', { fr: 'Amérique latine Sud', en: 'Latin America South' }],
  ['kr', { fr: 'Corée', en: 'Korea' }],
  ['jp1', { fr: 'Japon', en: 'Japan' }],
  ['oc1', { fr: 'Océanie', en: 'Oceania' }],
  ['sg2', { fr: 'Asie du Sud-Est', en: 'Southeast Asia' }],
  ['tw2', { fr: 'Taïwan', en: 'Taiwan' }],
  ['vn2', { fr: 'Vietnam', en: 'Vietnam' }],
] as const

export const regionName = (region: string, locale: 'fr' | 'en') =>
  REGIONS.find(([id]) => id === region)?.[1][locale] ?? region

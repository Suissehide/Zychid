import { useLanguage as useSiteLanguage } from '@zychid/ui/site/language'

import { en } from './en'
import { type Dictionary, fr } from './fr'

export const TEXTS = { fr, en }
export const useLanguage = useSiteLanguage<Dictionary>

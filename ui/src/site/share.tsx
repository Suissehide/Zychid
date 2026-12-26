import { toast } from '../feedback'
import { useLanguage } from './language'

const isAbort = (error: unknown) =>
  error instanceof DOMException && error.name === 'AbortError'

/** Le partage du téléphone, ou une copie de l'adresse. */
export function useShare(title: string, path: string, done: string) {
  const { t } = useLanguage()
  return async () => {
    const url = `${location.origin}${path}`
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      toast(done)
    } catch (error) {
      if (!isAbort(error)) {
        toast(t.copy.failed, 'error')
      }
    }
  }
}

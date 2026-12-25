import { Check, CircleCheck, Copy, Info, TriangleAlert, X } from 'lucide-react'
import {
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import { Button } from './button'
import { cn } from './cn'

const TONES = {
  info: { icon: Info, border: 'border-line', text: 'text-ink' },
  alert: { icon: TriangleAlert, border: 'border-alert', text: 'text-alert' },
  error: { icon: X, border: 'border-loss', text: 'text-loss' },
  ok: { icon: CircleCheck, border: 'border-ok', text: 'text-ok' },
}

export function Banner({
  tone = 'info',
  title,
  children,
}: {
  tone?: keyof typeof TONES
  title: string
  children?: ReactNode
}) {
  const { icon: Icon, border, text } = TONES[tone]
  return (
    <div
      className={cn(
        'flex items-start gap-3 border-2 bg-surface px-4 py-3.5',
        border,
      )}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <Icon aria-hidden className={cn('mt-px', text)} size={22} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-bold text-nav">{title}</span>
        {children && <span className="text-muted text-sm">{children}</span>}
      </div>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  text,
  children,
}: {
  icon?: ReactNode
  title: string
  text?: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3.5 border-2 border-line border-dashed px-5 py-9 text-center">
      {icon && <span className="text-muted">{icon}</span>}
      <span className="display text-[36px] leading-9">{title}</span>
      {text && <p className="m-0 max-w-80 text-muted text-nav">{text}</p>}
      {children}
    </div>
  )
}

/** Emplacement encore vide, aligné à gauche. */
export function EmptyBox({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-start gap-1.5 border-2 border-line border-dashed p-[26px]">
      <span className="display text-[32px] leading-8">{title}</span>
      <p className="m-0 max-w-[460px] text-muted text-nav">{text}</p>
      {children}
    </div>
  )
}

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn('animate-pulse bg-raised', className)} />
)

export function Dialog({
  open,
  onClose,
  title,
  danger,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  danger?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) {
      ref.current?.showModal()
    } else {
      ref.current?.close()
    }
  }, [open])
  return (
    <dialog
      aria-label={title}
      className={cn(
        'm-auto w-[min(420px,calc(100vw-40px))] border-2 bg-surface p-[22px] text-ink backdrop:bg-ground/80',
        danger ? 'border-alert' : 'border-line',
      )}
      onClose={onClose}
      ref={ref}
    >
      {open && (
        <div className="flex flex-col gap-3.5">
          <h2 className="display m-0 text-[36px] leading-9">{title}</h2>
          {children}
        </div>
      )}
    </dialog>
  )
}

export function Confirm({
  title,
  text,
  confirm,
  cancel,
  danger,
  open,
  onClose,
  onConfirm,
}: {
  title: string
  text: string
  confirm: string
  cancel: string
  danger?: boolean
  open: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <Dialog danger={danger} onClose={onClose} open={open} title={title}>
      <p className="m-0 text-nav">{text}</p>
      <div className="flex flex-wrap justify-end gap-2.5">
        <Button onClick={onClose} size="sm" variant="secondary">
          {cancel}
        </Button>
        <Button
          onClick={() => {
            onClose()
            onConfirm()
          }}
          size="sm"
          variant={danger ? 'danger' : 'primary'}
        >
          {confirm}
        </Button>
      </div>
    </Dialog>
  )
}

interface Toast {
  text: string
  tone: 'ok' | 'error'
}
let current: Toast | null = null
let timer: ReturnType<typeof setTimeout>
const listeners = new Set<() => void>()
const show = (toast: Toast | null) => {
  current = toast
  for (const listener of listeners) {
    listener()
  }
}

export function toast(text: string, tone: Toast['tone'] = 'ok') {
  clearTimeout(timer)
  show({ text, tone })
  timer = setTimeout(() => show(null), 4000)
}

export function Toaster() {
  const shown = useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => current,
  )
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-5 bottom-6 z-50 flex justify-center"
    >
      {shown && (
        <div
          className={cn(
            'inline-flex min-h-[52px] items-center gap-3 px-[18px] font-bold text-ground text-nav',
            shown.tone === 'ok' ? 'bg-ok' : 'bg-loss',
          )}
        >
          {shown.tone === 'ok' ? (
            <CircleCheck aria-hidden size={22} />
          ) : (
            <X aria-hidden size={22} />
          )}
          {shown.text}
        </div>
      )}
    </div>
  )
}

export function CopyField({
  label,
  value,
  labels,
}: {
  label: string
  value: string
  labels: { copy: string; copied: string; failed: string }
}) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast(labels.failed, 'error')
    }
  }
  return (
    <div className="flex flex-col gap-2">
      <span className="font-bold text-sm">{label}</span>
      <div className="flex items-center border border-muted bg-surface">
        <span className="min-w-0 flex-1 select-all truncate pl-3.5 font-semibold text-nav">
          {value.replace(/^https?:\/\//, '')}
        </span>
        <Button onClick={copy}>
          {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          {copied ? labels.copied : labels.copy}
        </Button>
      </div>
    </div>
  )
}

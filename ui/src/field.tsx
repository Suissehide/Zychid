import { Check, ChevronDown, Minus, Plus, X } from 'lucide-react'
import { type ComponentProps, type ReactNode, useId } from 'react'

import { cn } from './cn'

export const box =
  'h-[50px] w-full rounded-none border border-muted bg-surface px-3.5 text-base text-ink placeholder:text-muted disabled:border-dashed disabled:bg-ground disabled:text-muted'

/** Après un envoi refusé, va au premier champ à corriger, même hors de l'écran. */
export const focusError = (form: HTMLFormElement) =>
  requestAnimationFrame(() => {
    const wrong = form.querySelector<HTMLElement>(
      '[aria-invalid="true"], fieldset:has([role="alert"]) input',
    )
    wrong?.focus({ preventScroll: true })
    wrong?.scrollIntoView({ block: 'center' })
  })

interface FieldProps {
  label: string
  hint?: ReactNode
  error?: ReactNode
}

export function Field({
  id,
  label,
  hint,
  error,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-bold text-sm" htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? (
        <span
          className="inline-flex items-center gap-1.5 font-semibold text-loss text-xs"
          id={`${id}-aide`}
          role="alert"
        >
          <X aria-hidden size={15} />
          {error}
        </span>
      ) : (
        hint && (
          <span className="text-muted text-xs" id={`${id}-aide`}>
            {hint}
          </span>
        )
      )}
    </div>
  )
}

export function TextField({
  label,
  hint,
  error,
  icon,
  className,
  ...props
}: FieldProps & { icon?: ReactNode } & ComponentProps<'input'>) {
  const id = useId()
  return (
    <Field error={error} hint={hint} id={id} label={label}>
      <span className="relative block">
        <input
          aria-describedby={hint || error ? `${id}-aide` : undefined}
          aria-invalid={Boolean(error)}
          className={cn(
            box,
            icon && 'pr-12',
            error && 'border-2 border-loss',
            className,
          )}
          id={id}
          {...props}
        />
        {icon && (
          <span className="pointer-events-none absolute top-[15px] right-3.5">
            {icon}
          </span>
        )}
      </span>
    </Field>
  )
}

export function SelectField({
  label,
  hint,
  error,
  children,
  ...props
}: FieldProps & ComponentProps<'select'>) {
  const id = useId()
  return (
    <Field error={error} hint={hint} id={id} label={label}>
      <span className="relative block">
        <select
          aria-describedby={hint || error ? `${id}-aide` : undefined}
          className={cn(box, 'appearance-none pr-11')}
          id={id}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-[15px] right-3.5"
          size={20}
        />
      </span>
    </Field>
  )
}

export function Checkbox({
  label,
  hint,
  className,
  ...props
}: { label: ReactNode; hint?: ReactNode } & ComponentProps<'input'>) {
  return (
    <label
      className={cn(
        'flex min-h-11 items-center gap-3 py-1 text-left',
        className,
      )}
    >
      <span className="relative grid size-[22px] shrink-0 place-items-center">
        <input
          className="peer absolute inset-0 m-0 appearance-none rounded-none border border-muted bg-surface checked:border-primary checked:bg-primary"
          type="checkbox"
          {...props}
        />
        <Check
          aria-hidden
          className="pointer-events-none relative hidden text-ground peer-checked:block"
          size={16}
          strokeWidth={3}
        />
      </span>
      <span className="flex flex-col">
        <span className="font-semibold">{label}</span>
        {hint && <span className="text-muted text-xs">{hint}</span>}
      </span>
    </label>
  )
}

/** Un réglage qui s'applique au toucher, sans bouton « Enregistrer ». */
export function Switch({
  label,
  hint,
  checked,
  ...props
}: { label: string; hint?: string; checked: boolean } & Omit<
  ComponentProps<'button'>,
  'type' | 'role'
>) {
  const id = useId()
  return (
    <button
      aria-checked={checked}
      aria-describedby={hint ? `${id}-aide` : undefined}
      aria-labelledby={id}
      className="group flex min-h-[62px] w-full items-center gap-3 border-0 border-line border-t-2 border-solid bg-transparent px-0 py-2 text-left text-ink disabled:text-muted"
      role="switch"
      type="button"
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          'flex h-7 w-[52px] shrink-0 items-center border p-[3px]',
          checked
            ? 'justify-end border-primary bg-primary group-disabled:border-line group-disabled:bg-line'
            : 'border-muted',
        )}
      >
        <span
          className={cn(
            'size-5 group-disabled:bg-muted',
            checked ? 'bg-ground' : 'bg-ink',
          )}
        />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="font-semibold text-base" id={id}>
          {label}
        </span>
        {hint && (
          <span className="text-muted text-xs" id={`${id}-aide`}>
            {hint}
          </span>
        )}
      </span>
    </button>
  )
}

export function Radio({
  label,
  hint,
  ...props
}: { label: ReactNode; hint?: ReactNode } & ComponentProps<'input'>) {
  return (
    <label className="flex min-h-11 items-center gap-3 py-1 text-left">
      <input
        className="m-0 size-[22px] shrink-0 appearance-none rounded-full border border-muted bg-surface checked:border-[6px] checked:border-primary checked:bg-ground"
        type="radio"
        {...props}
      />
      <span className="flex flex-col">
        <span className="font-semibold">{label}</span>
        {hint && <span className="text-muted text-xs">{hint}</span>}
      </span>
    </label>
  )
}

/** Un nombre entre deux bornes, au bouton. */
export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  labels,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  labels: { less: string; more: string }
}) {
  const id = useId()
  const step = (by: 1 | -1) => (
    <button
      aria-label={by < 0 ? labels.less : labels.more}
      className="grid size-[50px] place-items-center border-0 bg-raised text-ink hover:bg-line disabled:bg-surface disabled:text-muted"
      disabled={by < 0 ? value <= min : value >= max}
      onClick={() => onChange(value + by)}
      type="button"
    >
      {by < 0 ? (
        <Minus aria-hidden size={20} />
      ) : (
        <Plus aria-hidden size={20} />
      )}
    </button>
  )
  return (
    // biome-ignore lint/a11y/useSemanticElements: une légende de fieldset ne se place pas ici.
    <div aria-labelledby={id} className="flex flex-col gap-1.5" role="group">
      <span className="font-bold text-sm" id={id}>
        {label}
      </span>
      <span className="flex items-center">
        {step(-1)}
        <output className="num w-16 text-center text-[34px] leading-none">
          {value}
        </output>
        {step(1)}
      </span>
    </div>
  )
}

/** Choix unique en cartes, deux par ligne ou trois côte à côte. */
export function ChoiceCards<T extends string>({
  legend,
  name,
  value,
  onChange,
  options,
}: {
  legend: string
  name: string
  value: T
  onChange: (value: T) => void
  options: {
    value: T
    title: string
    text: string
    /** Pas encore ouvert : le mot l'annonce, le texte dit pourquoi. */
    closed?: string
  }[]
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-2 p-0 font-bold text-sm">{legend}</legend>
      <div
        className={cn(
          'grid gap-3',
          options.length === 3
            ? 'grid-cols-1 sm:grid-cols-3'
            : 'grid-cols-2 max-[360px]:grid-cols-1',
        )}
      >
        {options.map((option) => (
          <label
            className="group relative flex min-h-24 flex-col gap-1.5 border border-muted bg-surface p-[18px] text-muted has-disabled:border-dashed has-disabled:bg-transparent has-checked:border-3 has-checked:border-primary has-checked:bg-raised has-checked:p-4 has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-primary has-focus-visible:outline-offset-3"
            key={option.value}
          >
            <input
              checked={value === option.value}
              className="sr-only"
              disabled={Boolean(option.closed)}
              name={name}
              onChange={() => onChange(option.value)}
              type="radio"
              value={option.value}
            />
            <span
              className={cn(
                'display flex items-center justify-between gap-2 text-[26px] text-ink leading-[26px]',
                option.closed && 'flex-wrap',
              )}
            >
              {option.title}
              <Check
                aria-hidden
                className="hidden group-has-checked:block"
                size={20}
              />
              {option.closed && (
                <span className="border border-muted px-2 font-bold font-sans text-xs normal-case leading-[22px]">
                  {option.closed}
                </span>
              )}
            </span>
            <span className="text-sm">{option.text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

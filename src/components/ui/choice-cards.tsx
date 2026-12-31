import { type ReactNode, useId } from 'react'
import { cn } from '../../lib/utils'
import { Checkbox } from './checkbox'
import { Radio } from './radio-group'

export type ChoiceCard<T extends string> = {
  value: T
  title: ReactNode
  description?: ReactNode
  /** Before the text, e.g. an icon. */
  start?: ReactNode
  /** At the end of the title line, e.g. a price. */
  end?: ReactNode
  disabled?: boolean
}

type Shared<T extends string> = {
  /** Name of the group, shown as the legend. */
  label: ReactNode
  hideLabel?: boolean
  options: readonly ChoiceCard<T>[]
  /** Form field name. Generated when left out. */
  name?: string
  helperText?: ReactNode
  error?: boolean
  required?: boolean
  disabled?: boolean
  /** Classes of the grid of cards, e.g. `sm:grid-cols-3`. */
  className?: string
}
export type ChoiceCardsProps<T extends string> = Shared<T> &
  (
    | { multiple?: false; value: T | null; onChange: (value: T) => void }
    | {
        /** Any number of cards, with checkboxes. */
        multiple: true
        value: readonly T[]
        onChange: (value: T[]) => void
      }
  )

/**
 * A choice among cards, when each option needs more than a line: a ticket, a plan. The whole card is clickable. Inside
 * are native radio buttons, or checkboxes with `multiple`.
 */
export function ChoiceCards<T extends string>(props: ChoiceCardsProps<T>) {
  const { label, hideLabel, options, name, helperText, error = false, required, disabled, className } = props
  const id = useId()
  const isChosen = (value: T) => (props.multiple ? props.value.includes(value) : props.value === value)

  return (
    <fieldset
      role={props.multiple ? undefined : 'radiogroup'}
      disabled={disabled}
      aria-describedby={helperText ? `${id}-helper` : undefined}
      aria-invalid={(!props.multiple && error) || undefined}
      aria-required={(!props.multiple && required) || undefined}
      className="m-0 min-w-0 border-0 p-0"
    >
      <legend className={cn('mb-2 p-0 text-sm font-bold', hideLabel && 'sr-only')}>
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-destructive-ink">
            *
          </span>
        )}
      </legend>
      <div className={cn('grid gap-3', className)}>
        {options.map((option, index) => {
          const control = {
            name: name ?? id,
            value: option.value,
            checked: isChosen(option.value),
            disabled: option.disabled,
            // The title names the control and the rest describes it, instead of one long name.
            'aria-labelledby': `${id}-${index}-title`,
            'aria-describedby':
              cn(option.end !== undefined && `${id}-${index}-end`, option.description !== undefined && `${id}-${index}-text`) || undefined,
            color: error ? ('error' as const) : undefined,
            className: cn(
              'flex w-full items-start gap-3 rounded-2xl border-2 border-b-4 border-border bg-card p-4 text-card-foreground transition-colors motion-reduce:transition-none',
              'hover:not-has-disabled:border-muted-foreground/40 has-checked:border-primary has-checked:bg-primary/5 hover:has-checked:not-has-disabled:border-primary',
              error && 'border-destructive',
            ),
            label: (
              <>
                {option.start && <span className="inline-flex shrink-0 text-muted-foreground">{option.start}</span>}
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex min-h-6 items-center justify-between gap-3">
                    <span id={`${id}-${index}-title`} className="text-base font-bold">
                      {option.title}
                    </span>
                    {option.end !== undefined && (
                      <span id={`${id}-${index}-end`} className="shrink-0 font-bold">
                        {option.end}
                      </span>
                    )}
                  </span>
                  {option.description !== undefined && (
                    <span id={`${id}-${index}-text`} className="text-sm font-normal text-muted-foreground">
                      {option.description}
                    </span>
                  )}
                </span>
              </>
            ),
          }
          return props.multiple ? (
            <Checkbox
              key={option.value}
              {...control}
              // The browser has no "at least one": the first card asks for it while none is chosen.
              required={required && index === 0 && props.value.length === 0}
              onChange={(checked) =>
                props.onChange(checked ? [...props.value, option.value] : props.value.filter((value) => value !== option.value))
              }
            />
          ) : (
            <Radio key={option.value} {...control} required={required} onChange={() => props.onChange(option.value)} />
          )
        })}
      </div>
      {helperText && (
        <p id={`${id}-helper`} className={cn('m-0 mt-2 text-xs', error ? 'font-bold text-destructive-ink' : 'text-muted-foreground')}>
          {helperText}
        </p>
      )}
    </fieldset>
  )
}

import { type ButtonHTMLAttributes, type ClipboardEvent, type KeyboardEvent, type ReactNode, useState } from 'react'
import { cn } from '../../lib/utils'
import { focusRing } from './button'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'
import { XIcon } from './icons'

const base = 'inline-flex shrink-0 items-center px-3 text-xs whitespace-nowrap'

// 3D depth: a darker base in the chip's own colour (an inset shadow, not a grey shadow underneath). The text moves
// up 3px to stay centred on the top part.
const depth = 'pb-[3px] shadow-[inset_0_-3px_0_rgb(0_0_0/0.22)]'
// Neutral chip: the base in the border colour.
const depthNeutral = 'pb-[3px] shadow-[inset_0_-3px_0_var(--border)]'
// Sinks when pressed, like the buttons.
const press = 'active:translate-y-px active:pb-0 active:shadow-none'

const neutralColors = 'bg-neutral text-neutral-foreground'

type ChipContentProps = {
  /** Decorative icon or emoji before the text. */
  icon?: ReactNode
  children: ReactNode
  /** Background and text classes, e.g. `bg-red-700 text-white`. Without them the chip is neutral. */
  colors?: string
}

function ChipContent({ icon, children }: Pick<ChipContentProps, 'icon' | 'children'>) {
  return (
    <>
      {icon && (
        <span aria-hidden="true" className="mr-1">
          {icon}
        </span>
      )}
      {children}
    </>
  )
}

export type ChipProps = ChipContentProps & {
  /** Shows an ✕ that calls it: a closable chip. */
  onClose?: () => void
  /** Accessible name of the ✕. Default: "Remove" and the chip's text. */
  closeLabel?: string
  /**
   * The ✕ is a Tab stop (default). Fields with chips turn it off: there the focus stays in the input, and Backspace
   * removes the last chip.
   */
  closeFocusable?: boolean
  /** `small`: 24px, for chips inside a field. */
  size?: 'small' | 'medium'
  className?: string
}

/** Read-only chip, 28px tall (24px small). With `onClose`, a closable chip with an ✕. */
export function Chip({ icon, children, colors, onClose, closeLabel, closeFocusable = true, size = 'medium', className }: ChipProps) {
  const name = closeLabel ?? `Remove ${typeof children === 'string' || typeof children === 'number' ? children : ''}`.trim()
  return (
    <span
      className={cn(
        base,
        'rounded-xl font-bold',
        size === 'small' ? 'h-6 px-2' : 'h-7',
        colors ? depth : depthNeutral,
        colors ?? neutralColors,
        onClose && (size === 'small' ? 'pr-0.5' : 'pr-1'),
        className,
      )}
    >
      <ChipContent icon={icon}>{children}</ChipContent>
      {onClose && (
        <button
          type="button"
          aria-label={name}
          title={name}
          tabIndex={closeFocusable ? undefined : -1}
          // Inside a field, a click on the ✕ leaves the focus in the input.
          onMouseDown={(event) => !closeFocusable && event.preventDefault()}
          onClick={(event) => {
            event.stopPropagation()
            onClose()
          }}
          className="touch-target ml-1 inline-flex size-5 cursor-pointer items-center justify-center rounded-full opacity-70 transition hover:bg-black/15 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none"
        >
          <XIcon className="size-3" />
        </button>
      )}
    </span>
  )
}

export type ToggleChipProps = ChipContentProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'children'> & {
    pressed: boolean
    /** `group`: a chip for a whole group of options, with squarer corners and heavier text. */
    variant?: 'default' | 'group'
  }

/** Selectable filter chip, 32px tall. Unselected, it is neutral with a border. */
export function ToggleChip({ icon, children, colors, pressed, variant = 'default', className, ...props }: ToggleChipProps) {
  const shape = variant === 'group' ? 'rounded-lg font-extrabold tracking-wide' : 'rounded-xl font-bold'
  // Selected, the border turns transparent instead of disappearing, so both states have the same size.
  const state = pressed
    ? cn('border border-transparent', colors ?? neutralColors, colors ? depth : depthNeutral)
    : cn('border border-border bg-card text-muted-foreground hover:text-foreground', depthNeutral)
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        base,
        'h-8 cursor-pointer transition disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0',
        press,
        focusRing,
        shape,
        state,
        className,
      )}
      {...props}
    >
      <ChipContent icon={icon}>{children}</ChipContent>
    </button>
  )
}

export type ChipInputProps = FieldOwnProps & {
  value: readonly string[]
  onChange: (value: string[]) => void
  placeholder?: string
  /** Keys that turn the text into a chip, besides Enter. Pasted text is split on them too. */
  separators?: readonly string[]
  /** Return false to refuse a chip (e.g. not an email). */
  validate?: (chip: string) => boolean
  /** The same chip twice. */
  allowDuplicates?: boolean
  /** At most this many chips; the input hides when it is reached. */
  max?: number
  /** Background and text classes of the chips. */
  colors?: string
  size?: 'small' | 'medium'
  disabled?: boolean
  name?: string
  id?: string
  className?: string
}

/**
 * An editable list of chips in a field: type and press Enter (or a separator such as a comma) to add one, Backspace in
 * the empty input removes the last, and each chip has an ✕. Text left in the input becomes a chip when the field loses
 * the focus.
 */
export function ChipInput({
  label,
  hideLabel,
  helperText,
  error = false,
  required,
  fullWidth,
  value,
  onChange,
  placeholder,
  separators = [','],
  validate,
  allowDuplicates = false,
  max,
  colors,
  size = 'medium',
  disabled,
  name,
  id,
  className,
}: ChipInputProps) {
  const [text, setText] = useState('')
  const full = max !== undefined && value.length >= max

  const add = (raw: readonly string[]) => {
    const next = [...value]
    for (const piece of raw) {
      const chip = piece.trim()
      if (!chip || (max !== undefined && next.length >= max)) continue
      if (!allowDuplicates && next.includes(chip)) continue
      if (validate && !validate(chip)) continue
      next.push(chip)
    }
    if (next.length !== value.length) onChange(next)
  }
  const split = (raw: string) => {
    let pieces = [raw]
    for (const separator of separators) pieces = pieces.flatMap((piece) => piece.split(separator))
    return pieces
  }
  const commit = () => {
    if (!text.trim()) return
    add([text])
    setText('')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter' || separators.includes(event.key)) {
      if (event.key === 'Enter' && !text.trim()) return
      event.preventDefault()
      commit()
    } else if (event.key === 'Backspace' && text === '' && value.length > 0) {
      event.preventDefault()
      onChange(value.slice(0, -1))
    }
  }
  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text')
    const pieces = split(pasted)
    if (pieces.length < 2) return
    event.preventDefault()
    add(pieces)
  }

  return (
    <Field
      id={id}
      label={label}
      hideLabel={hideLabel}
      helperText={helperText}
      error={error}
      required={required}
      fullWidth={fullWidth}
      className={className}
    >
      {({ id: inputId, describedBy }) => (
        <div
          className={cn(inputBoxVariants({ size, error }), 'flex-wrap gap-1.5 py-1', disabled && 'cursor-not-allowed opacity-60')}
          onMouseDown={(event) => {
            // A click on the box (not on a chip) puts the focus in the input.
            if (event.target === event.currentTarget) {
              event.preventDefault()
              document.getElementById(inputId)?.focus()
            }
          }}
        >
          <ul className="contents m-0 list-none p-0">
            {value.map((chip, index) => (
              <li key={`${chip}-${index}`} className="contents">
                <Chip size="small" colors={colors} onClose={disabled ? undefined : () => onChange(value.filter((_, at) => at !== index))}>
                  {chip}
                </Chip>
              </li>
            ))}
          </ul>
          {!full && (
            <input
              id={inputId}
              type="text"
              aria-describedby={describedBy}
              aria-invalid={error || undefined}
              enterKeyHint="enter"
              autoComplete="off"
              disabled={disabled}
              placeholder={value.length === 0 ? placeholder : undefined}
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              onBlur={commit}
              className={cn(bareInput, 'min-w-24 py-1.5')}
            />
          )}
          {name !== undefined && value.map((chip, index) => <input key={`${chip}-${index}`} type="hidden" name={name} value={chip} />)}
        </div>
      )}
    </Field>
  )
}

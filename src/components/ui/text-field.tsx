import {
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  type TextareaHTMLAttributes,
  useRef,
  useState,
} from 'react'
import { cn } from '../../lib/utils'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'

type Shared = FieldOwnProps & {
  size?: 'small' | 'medium'
  /** Element before the text, such as an icon or a unit. */
  startAdornment?: ReactNode
  /** Element after the text, such as a unit or an icon button. */
  endAdornment?: ReactNode
  /** Classes of the outer element (label, box and helper text). */
  className?: string
  /** Classes of the box around the input. */
  inputClassName?: string
}

type SingleLine = Shared &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'children' | 'className'> & {
    multiline?: false
    /**
     * A search field: Enter and a search button at the end call it with the text. The input gets `type="search"`
     * unless you set another type.
     */
    onSearch?: (value: string) => void
    /** Accessible name of the search button. */
    searchText?: string
    /** With `type="password"`, a button that shows and hides the password (default). */
    passwordToggle?: boolean
    /** Accessible name of the password button, which is pressed while the password shows. For translation. */
    showPasswordText?: string
  }
type MultiLine = Shared &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'className'> & {
    /** A `<textarea>` that the user can resize vertically. */
    multiline: true
    rows?: number
  }

export type TextFieldProps = SingleLine | MultiLine

type Native<T> = Omit<T, keyof Shared | 'id'>
const withoutMultiline = <T extends { multiline?: boolean }>({ multiline: _, ...props }: T) => props

const iconClass = 'size-5'
const EyeIcon = ({ crossed }: { crossed: boolean }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={iconClass}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {crossed && <path d="M4 4l16 16" />}
  </svg>
)
const SearchIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.25}
    strokeLinecap="round"
    className={iconClass}
  >
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
)
const inlineButton =
  'inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-60 -mr-1.5'

/**
 * Text input with a label, adornments and helper text. With `multiline`, a textarea. A password field gets a button
 * that shows the password, and `onSearch` makes a search field.
 */
export function TextField(props: TextFieldProps) {
  const [revealed, setRevealed] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const {
    label,
    hideLabel,
    helperText,
    error = false,
    required,
    fullWidth,
    size = 'medium',
    startAdornment,
    endAdornment,
    className,
    inputClassName,
    id,
    ...rest
  } = props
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
      {({ id: inputId, describedBy }) => {
        const common = {
          id: inputId,
          required,
          'aria-invalid': error || undefined,
          'aria-describedby': cn(describedBy, rest['aria-describedby']) || undefined,
        }
        return (
          <div className={cn(inputBoxVariants({ size, error }), rest.multiline && 'items-start', inputClassName)}>
            {startAdornment && <span className="inline-flex shrink-0 items-center text-muted-foreground">{startAdornment}</span>}
            {rest.multiline ? (
              <textarea
                rows={3}
                {...withoutMultiline(rest as Native<MultiLine>)}
                {...common}
                className={cn(bareInput, 'min-h-16 resize-y')}
              />
            ) : (
              <SingleLineInput
                props={withoutMultiline(rest as Native<SingleLine>)}
                common={common}
                inputRef={inputRef}
                revealed={revealed}
                onReveal={() => setRevealed(!revealed)}
                endAdornment={endAdornment}
              />
            )}
            {(rest.multiline || !needsOwnEnd(rest as Native<SingleLine>)) && endAdornment && (
              <span className="inline-flex shrink-0 items-center text-muted-foreground">{endAdornment}</span>
            )}
          </div>
        )
      }}
    </Field>
  )
}

const needsOwnEnd = (props: Native<SingleLine>) => !!props.onSearch || (props.type === 'password' && props.passwordToggle !== false)

function SingleLineInput({
  props,
  common,
  inputRef,
  revealed,
  onReveal,
  endAdornment,
}: {
  props: Omit<Native<SingleLine>, 'multiline'>
  common: Record<string, unknown>
  inputRef: RefObject<HTMLInputElement | null>
  revealed: boolean
  onReveal: () => void
  endAdornment?: ReactNode
}) {
  const {
    onSearch,
    searchText = 'Search',
    passwordToggle = true,
    showPasswordText = 'Show password',
    type,
    onKeyDown,
    ...inputProps
  } = props
  const password = type === 'password' && passwordToggle
  const search = () => onSearch?.(inputRef.current?.value ?? '')
  return (
    <>
      <input
        ref={inputRef}
        type={password && revealed ? 'text' : (type ?? (onSearch ? 'search' : undefined))}
        {...inputProps}
        {...common}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          onKeyDown?.(event)
          if (onSearch && event.key === 'Enter' && !event.defaultPrevented) {
            event.preventDefault()
            search()
          }
        }}
        className={cn(bareInput, onSearch && '[&::-webkit-search-cancel-button]:cursor-pointer')}
      />
      {endAdornment && (password || onSearch) && (
        <span className="inline-flex shrink-0 items-center text-muted-foreground">{endAdornment}</span>
      )}
      {password && (
        // Not a toggle of the form: the button only changes how the field shows its text.
        <button
          type="button"
          aria-label={showPasswordText}
          aria-pressed={revealed}
          aria-controls={common.id as string}
          title={showPasswordText}
          disabled={inputProps.disabled}
          onClick={onReveal}
          className={inlineButton}
        >
          <EyeIcon crossed={revealed} />
        </button>
      )}
      {onSearch && (
        <button
          type="button"
          aria-label={searchText}
          title={searchText}
          disabled={inputProps.disabled}
          onClick={search}
          className={inlineButton}
        >
          <SearchIcon />
        </button>
      )}
    </>
  )
}

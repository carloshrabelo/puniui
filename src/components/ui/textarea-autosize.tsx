import { type CSSProperties, type Ref, type TextareaHTMLAttributes, useCallback, useLayoutEffect, useRef } from 'react'
import { cn } from '../../lib/utils'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'

export type TextareaAutosizeProps = FieldOwnProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'rows' | 'className'> & {
    /** Height when empty, in lines. */
    minRows?: number
    /** Height it stops growing at, in lines; then it scrolls. No limit when left out. */
    maxRows?: number
    size?: 'small' | 'medium'
    ref?: Ref<HTMLTextAreaElement>
    /** Classes of the outer element (label, box and helper text). */
    className?: string
    /** Classes of the box around the textarea. */
    inputClassName?: string
  }

/** Whether the browser sizes a textarea to its content by itself (`field-sizing: content`). */
const fieldSizing = typeof CSS !== 'undefined' && CSS.supports('field-sizing', 'content')

/**
 * A textarea that grows with its text, between `minRows` and `maxRows` lines, in the Text Field box. Uses CSS
 * `field-sizing: content` where the browser has it, and measures the text elsewhere.
 */
export function TextareaAutosize({
  label,
  hideLabel,
  helperText,
  error = false,
  required,
  fullWidth,
  minRows = 2,
  maxRows,
  size = 'medium',
  ref,
  id,
  className,
  inputClassName,
  onInput,
  ...props
}: TextareaAutosizeProps) {
  const inner = useRef<HTMLTextAreaElement | null>(null)
  const setRef = (element: HTMLTextAreaElement | null) => {
    inner.current = element
    if (typeof ref === 'function') ref(element)
    else if (ref) ref.current = element
  }

  // Fallback: height to fit the text, within the limits.
  const resize = useCallback(() => {
    const element = inner.current
    if (fieldSizing || !element) return
    const style = getComputedStyle(element)
    const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
    const min = minRows * line + padding
    const max = maxRows ? maxRows * line + padding : Number.POSITIVE_INFINITY
    element.style.height = 'auto'
    const content = element.scrollHeight
    element.style.height = `${Math.min(max, Math.max(min, content))}px`
    element.style.overflowY = content > max ? 'auto' : 'hidden'
  }, [minRows, maxRows])
  useLayoutEffect(resize, [resize, props.value])

  // `lh` is the textarea's own line height; 1rem is the vertical padding of the input.
  const limits = {
    fieldSizing: 'content',
    minHeight: `calc(${minRows}lh + 1rem)`,
    maxHeight: maxRows ? `calc(${maxRows}lh + 1rem)` : undefined,
  } as CSSProperties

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
        <div className={cn(inputBoxVariants({ size, error }), 'items-start', inputClassName)}>
          <textarea
            {...props}
            ref={setRef}
            id={inputId}
            rows={minRows}
            required={required}
            aria-invalid={error || undefined}
            aria-describedby={cn(describedBy, props['aria-describedby']) || undefined}
            onInput={(event) => {
              resize()
              onInput?.(event)
            }}
            style={{ ...(fieldSizing ? limits : undefined), ...props.style }}
            className={cn(bareInput, 'resize-none')}
          />
        </div>
      )}
    </Field>
  )
}

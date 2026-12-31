import { type ChangeEvent, type FormEvent, type FormHTMLAttributes, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { cn } from '../../lib/utils'

type AnyValues = Record<string, unknown>

/** What a check returns: an error message, or nothing when the value is fine. */
type Outcome = string | undefined | null | false

export type Rule<V = unknown, Values extends AnyValues = AnyValues> = {
  /** Not empty: not '', null, undefined, false or an empty list. */
  required?: boolean
  /** Text that must match. */
  pattern?: RegExp
  /** Smallest number, or shortest text or list. */
  min?: number
  /** Largest number, or longest text or list. */
  max?: number
  /** Your own check, sync or async; return the error message. Gets all the values, e.g. to compare two fields. */
  validate?: (value: V, values: Values) => Outcome | Promise<Outcome>
  /** Message of the built-in checks of this rule. */
  message?: string
}

export type FormErrors<Values extends AnyValues> = Partial<Record<keyof Values, string>>

export type UseFormOptions<Values extends AnyValues> = {
  initialValues: Values
  /** Called with valid values. Return field errors (e.g. from the server) to show them. */
  onSubmit?: (values: Values) => void | FormErrors<Values> | Promise<void | FormErrors<Values>>
  /** Rules per field, besides the ones on each FormField. */
  rules?: { [K in keyof Values]?: Rule<Values[K], Values>[] }
}

export type FormApi<Values extends AnyValues> = {
  values: Values
  errors: FormErrors<Values>
  /** Fields with an async check running. */
  validating: Partial<Record<keyof Values, boolean>>
  /** The user left the field at least once. */
  touched: Partial<Record<keyof Values, boolean>>
  /** A submit was tried; fields then check on every change. */
  submitted: boolean
  /** `onSubmit` is running. */
  submitting: boolean
  /** Some value differs from the initial ones. */
  dirty: boolean
  setValue: <K extends keyof Values>(name: K, value: Values[K], options?: { validate?: boolean }) => void
  setError: (name: keyof Values, message: string | undefined) => void
  /** Checks one field; resolves with its error. */
  validateField: (name: keyof Values) => Promise<string | undefined>
  /** Checks every field; resolves with true when all are valid. */
  validate: () => Promise<boolean>
  /** Back to the initial values (or new ones), with no errors. */
  reset: (values?: Values) => void
  /** Submit handler for a `<form>`: checks every field, then calls `onSubmit`. */
  handleSubmit: (event?: FormEvent) => Promise<void>
  /** @internal Rules registered by FormField. */
  fieldRules: { current: Map<keyof Values, { rules: Rule<never, Values>[]; label?: string }> }
  /** @internal The rendered form, to focus the first invalid field. */
  formRef: { current: HTMLFormElement | null }
}

const isEmpty = (value: unknown) =>
  value === undefined || value === null || value === '' || value === false || (Array.isArray(value) && value.length === 0)

const measure = (value: unknown) =>
  typeof value === 'number' ? value : typeof value === 'string' || Array.isArray(value) ? value.length : undefined

async function check<Values extends AnyValues>(
  value: unknown,
  values: Values,
  rules: Rule<never, Values>[],
  label: string | undefined,
): Promise<string | undefined> {
  const name = label ?? 'This field'
  for (const rule of rules) {
    if (rule.required && isEmpty(value)) return rule.message ?? `${name} is required.`
    if (isEmpty(value)) continue
    const size = measure(value)
    const unit = typeof value === 'number' ? '' : typeof value === 'string' ? ' characters' : ' items'
    if (rule.min !== undefined && size !== undefined && size < rule.min)
      return rule.message ?? (unit ? `${name} needs at least ${rule.min}${unit}.` : `${name} must be at least ${rule.min}.`)
    if (rule.max !== undefined && size !== undefined && size > rule.max)
      return rule.message ?? (unit ? `${name} takes at most ${rule.max}${unit}.` : `${name} must be at most ${rule.max}.`)
    if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) return rule.message ?? `${name} is not valid.`
    if (rule.validate) {
      const outcome = await rule.validate(value as never, values)
      if (outcome) return outcome
    }
  }
  return undefined
}

/**
 * Form state: values, errors and the submit. Fields check on blur (text) or on change (picks), and on every change once
 * they have an error or a submit was tried. A submit checks everything, focuses the first invalid field, and only then
 * calls `onSubmit`.
 */
export function useForm<Values extends AnyValues>({ initialValues, onSubmit, rules }: UseFormOptions<Values>): FormApi<Values> {
  const [initial, setInitial] = useState(initialValues)
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<FormErrors<Values>>({})
  const [validating, setValidating] = useState<Partial<Record<keyof Values, boolean>>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const valuesRef = useRef(values)
  const fieldRules = useRef(new Map<keyof Values, { rules: Rule<never, Values>[]; label?: string }>())
  const formRef = useRef<HTMLFormElement | null>(null)
  /** Latest check per field: an older async check that ends later is ignored. */
  const runs = useRef(new Map<keyof Values, number>())

  const rulesOf = (name: keyof Values) => {
    const own = fieldRules.current.get(name)
    return { rules: [...((rules?.[name] as Rule<never, Values>[] | undefined) ?? []), ...(own?.rules ?? [])], label: own?.label }
  }

  const setError = (name: keyof Values, message: string | undefined) =>
    setErrors((current) => (current[name] === message ? current : { ...current, [name]: message }))

  const validateField = async (name: keyof Values) => {
    const run = (runs.current.get(name) ?? 0) + 1
    runs.current.set(name, run)
    const { rules: list, label } = rulesOf(name)
    const pending = list.some((rule) => rule.validate)
    if (pending) setValidating((current) => ({ ...current, [name]: true }))
    const error = await check(valuesRef.current[name], valuesRef.current, list, label)
    if (runs.current.get(name) !== run) return error
    if (pending) setValidating((current) => ({ ...current, [name]: false }))
    setError(name, error)
    return error
  }

  const names = () => [...new Set<keyof Values>([...(Object.keys(rules ?? {}) as (keyof Values)[]), ...fieldRules.current.keys()])]

  const validate = async () => {
    const results = await Promise.all(names().map(validateField))
    return results.every((error) => !error)
  }

  const setValue = <K extends keyof Values>(name: K, value: Values[K], options: { validate?: boolean } = {}) => {
    valuesRef.current = { ...valuesRef.current, [name]: value }
    setValues(valuesRef.current)
    if (options.validate || submitted || errors[name]) void validateField(name)
  }

  const focusFirstError = () =>
    requestAnimationFrame(() => {
      const form = formRef.current
      if (!form) return
      const invalid = [...form.querySelectorAll<HTMLElement>('[data-form-field]')].find((field) => field.dataset.invalid === 'true')
      invalid
        ?.querySelector<HTMLElement>('input:not([type=hidden]):not([disabled]), textarea, select, button:not([disabled]), [tabindex="0"]')
        ?.focus()
    })

  const handleSubmit = async (event?: FormEvent) => {
    event?.preventDefault()
    setSubmitted(true)
    setTouched(Object.fromEntries(names().map((name) => [name, true])) as Partial<Record<keyof Values, boolean>>)
    if (!(await validate())) {
      focusFirstError()
      return
    }
    if (!onSubmit) return
    setSubmitting(true)
    try {
      const serverErrors = await onSubmit(valuesRef.current)
      if (serverErrors && Object.values(serverErrors).some(Boolean)) {
        setErrors((current) => ({ ...current, ...serverErrors }))
        focusFirstError()
      }
    } finally {
      setSubmitting(false)
    }
  }

  const reset = (next?: Values) => {
    const base = next ?? initial
    if (next) setInitial(next)
    valuesRef.current = base
    runs.current.clear()
    setValues(base)
    setErrors({})
    setValidating({})
    setTouched({})
    setSubmitted(false)
  }

  const dirty = (Object.keys(values) as (keyof Values)[]).some((key) => !Object.is(values[key], initial[key]))

  return {
    values,
    errors,
    validating,
    touched,
    submitted,
    submitting,
    dirty,
    setValue,
    setError,
    validateField,
    validate,
    reset,
    handleSubmit,
    fieldRules,
    formRef,
  }
}

export type FormProps<Values extends AnyValues> = Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'onReset'> & {
  form: FormApi<Values>
  children: ReactNode
}

/**
 * A native `<form>` driven by `useForm`: submit checks every field first, and a reset button puts back the initial
 * values. The browser's own validation bubbles are off (`noValidate`); the fields show the messages.
 */
export function Form<Values extends AnyValues>({ form, className, children, ...props }: FormProps<Values>) {
  return (
    <form
      ref={(node) => {
        form.formRef.current = node
      }}
      noValidate
      onSubmit={(event) => void form.handleSubmit(event)}
      onReset={(event) => {
        event.preventDefault()
        form.reset()
      }}
      className={cn('flex flex-col gap-4', className)}
      {...props}
    >
      {children}
    </form>
  )
}

export type FormFieldRender<V> = {
  name: string
  value: V
  setValue: (value: V) => void
  /** Marks the field as visited and checks it. */
  onBlur: () => void
  error: boolean
  /** The error message, or the field's own `helperText`. */
  helperText: ReactNode
  required: boolean
  /** An async check is running. */
  validating: boolean
  /** Id of the message shown with `showError`: pass it as `aria-describedby` (Checkbox) or `describedBy` (Switch). */
  messageId: string | undefined
  /** Props for TextField (and native inputs): string value, change event, check on blur. */
  input: {
    name: string
    value: string
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
    onBlur: () => void
    error: boolean
    helperText: ReactNode
    required: boolean
  }
  /** Props for controls that call `onChange(value)`: Select, NumberField, Autocomplete, RadioGroup, Slider, DatePicker, TimeField, ColorPicker. Checks on change. */
  control: {
    name: string
    value: V
    onChange: (value: V) => void
    error: boolean
    helperText: ReactNode
    required: boolean
  }
  /** Props for Checkbox and Switch. Checks on change. */
  toggle: {
    name: string
    checked: boolean
    onChange: (checked: boolean) => void
  }
}

export type FormFieldProps<Values extends AnyValues, K extends keyof Values & string> = {
  form: FormApi<Values>
  name: K
  rules?: Rule<Values[K], Values>[]
  /** The field's name in the default messages ("Email is required."). */
  label?: string
  /** Hint shown while there is no error. */
  helperText?: ReactNode
  /** Shows the error under the control, for controls with no helper text of their own (Checkbox, Switch, Slider). */
  showError?: boolean
  children: (field: FormFieldRender<Values[K]>) => ReactNode
}

/** Connects one control to the form: its value, its rules, and its error message. */
export function FormField<Values extends AnyValues, K extends keyof Values & string>({
  form,
  name,
  rules = [],
  label,
  helperText,
  showError = false,
  children,
}: FormFieldProps<Values, K>) {
  form.fieldRules.current.set(name, { rules: rules as Rule<never, Values>[], label })
  useEffect(() => {
    const registry = form.fieldRules.current
    return () => {
      registry.delete(name)
    }
  }, [form.fieldRules, name])

  const messageId = useId()
  const value = form.values[name]
  const message = form.errors[name]
  const error = Boolean(message)
  const required = rules.some((rule) => rule.required)
  const shownHelper = message ?? helperText
  const onBlur = () => void form.validateField(name)
  const setValue = (next: Values[K]) => form.setValue(name, next)
  const setAndCheck = (next: Values[K]) => form.setValue(name, next, { validate: true })

  const field: FormFieldRender<Values[K]> = {
    name,
    value,
    setValue,
    onBlur,
    error,
    helperText: shownHelper,
    required,
    validating: Boolean(form.validating[name]),
    messageId: showError && shownHelper ? messageId : undefined,
    input: {
      name,
      value: value === null || value === undefined ? '' : String(value),
      onChange: (event) => setValue(event.target.value as Values[K]),
      onBlur,
      error,
      helperText: shownHelper,
      required,
    },
    control: { name, value, onChange: setAndCheck, error, helperText: shownHelper, required },
    toggle: { name, checked: Boolean(value), onChange: (checked) => setAndCheck(checked as Values[K]) },
  }

  return (
    <div data-form-field={name} data-invalid={error} className="contents">
      {children(field)}
      {showError && shownHelper && (
        <p id={messageId} className={cn('-mt-2 mb-0 text-xs', error ? 'font-bold text-destructive-ink' : 'text-muted-foreground')}>
          {shownHelper}
        </p>
      )}
    </div>
  )
}

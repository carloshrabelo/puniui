import { type ClipboardEvent, type KeyboardEvent, useId, useMemo, useRef, useState } from 'react'
import { useClickAway } from '../../hooks/use-click-away'
import { formatMasked, type Mask, unmask } from '../../lib/mask'
import { matchesAll } from '../../lib/match-ranges'
import { cn } from '../../lib/utils'
import type { FieldOwnProps } from './field'
import { Highlight } from './highlight'
import { CaretDownIcon, MagnifyingGlassIcon } from './icons'
import { MenuItem, MenuList, MenuListEmpty, MenuListStatus } from './menu-list'
import { TextField } from './text-field'

export type PhoneCountry = {
  /** ISO 3166 code, e.g. "PT", or "ZZ" for the free international format. */
  code: string
  /** Country calling code without the "+", e.g. "351". Empty for the free format, where it is typed. */
  dial: string
  /** Mask of the national number, as typed in that country (see the TextField `mask` prop). */
  mask: Mask
  /** A national number written in the mask, shown as the placeholder. */
  example: string
  /** Leading digit dropped in the international number, e.g. the "0" of "06 12 34 56 78" in France. */
  trunk?: string
}

/** The countries PuniUI formats out of the box, plus `ZZ`, a free international number typed with its "+". */
export const PHONE_COUNTRIES: readonly PhoneCountry[] = [
  { code: 'BR', dial: '55', mask: (raw) => (raw.length > 10 ? '(99) 99999-9999' : '(99) 9999-99999'), example: '(11) 91234-5678' },
  { code: 'FR', dial: '33', mask: '99 99 99 99 99', example: '06 12 34 56 78', trunk: '0' },
  { code: 'DE', dial: '49', mask: '99999 99999999', example: '01512 3456789', trunk: '0' },
  { code: 'IT', dial: '39', mask: '999 999 9999', example: '312 345 6789' },
  { code: 'PT', dial: '351', mask: '999 999 999', example: '912 345 678' },
  { code: 'ES', dial: '34', mask: '999 99 99 99', example: '612 34 56 78' },
  { code: 'GB', dial: '44', mask: '99999 999999', example: '07400 123456', trunk: '0' },
  { code: 'US', dial: '1', mask: '(999) 999-9999', example: '(201) 555-0123' },
  { code: 'ZZ', dial: '', mask: '+999 9999 9999 9999', example: '+81 3 1234 5678' },
]

/** The flag of a country code, from its two regional indicator letters; a globe for the free format. */
export const flagOf = (code: string) =>
  code === 'ZZ'
    ? '🌐'
    : String.fromCodePoint(
        ...code
          .toUpperCase()
          .split('')
          .map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65),
      )

const digitsOf = (text: string) => text.replace(/\D/g, '')

/** The international (E.164) number of a national one: "+351912345678". Empty while nothing is typed. */
export function toE164(country: PhoneCountry, raw: string) {
  if (!raw) return ''
  if (!country.dial) return `+${raw}`
  const national = country.trunk && raw.startsWith(country.trunk) ? raw.slice(country.trunk.length) : raw
  return `+${country.dial}${national}`
}

/**
 * Splits an international number into the country and its national digits: the longest calling code that matches
 * wins, and `preferred` breaks ties between countries that share one. Unknown codes fall back to the free format.
 */
export function parseE164(value: string, countries: readonly PhoneCountry[], preferred?: string) {
  const digits = digitsOf(value)
  const free = countries.find((country) => !country.dial)
  const matching = countries
    .filter((country) => country.dial && digits.startsWith(country.dial))
    .sort((a, b) => b.dial.length - a.dial.length || (a.code === preferred ? -1 : b.code === preferred ? 1 : 0))
  const country = matching[0]
  if (!country) return { country: free ?? countries[0], raw: free ? digits : '' }
  const national = digits.slice(country.dial.length)
  return { country, raw: national && country.trunk ? country.trunk + national : national }
}

export type PhoneFieldProps = FieldOwnProps & {
  /** The number in international format (E.164), e.g. "+351912345678", or "" (controlled). */
  value?: string
  /** The first number (uncontrolled). */
  defaultValue?: string
  /** Called with the international number ("" while empty) and the chosen country. */
  onChange?: (value: string, details: { country: PhoneCountry; national: string }) => void
  /** Country picked at first when the value does not say. Default: "PT". */
  defaultCountry?: string
  /** The countries to offer, in this order of preference. Default: `PHONE_COUNTRIES`. */
  countries?: readonly PhoneCountry[]
  /** Language of the country names (from the browser's `Intl.DisplayNames`). Default: "en". */
  locale?: string
  /** Accessible name of the country button, for translation: "Country". */
  countryLabel?: string
  /** Accessible name and placeholder of the country search. */
  searchLabel?: string
  /** Shown when the country search finds nothing. */
  noOptionsText?: string
  /** Name of the free international format in the list. */
  otherCountryText?: string
  /** Form field name: the international number goes in a hidden input. */
  name?: string
  size?: 'small' | 'medium'
  disabled?: boolean
  id?: string
  className?: string
}

/**
 * A phone number: a country picker (flag and calling code, with search) and the national number, formatted as it is
 * typed in that country. The value is the international E.164 number, and pasting one picks its country.
 */
export function PhoneField({
  value,
  defaultValue = '',
  onChange,
  defaultCountry = 'PT',
  countries = PHONE_COUNTRIES,
  locale = 'en',
  countryLabel = 'Country',
  searchLabel = 'Search countries',
  noOptionsText = 'No countries found',
  otherCountryText = 'Other (international)',
  name,
  size = 'medium',
  disabled,
  id,
  className,
  ...field
}: PhoneFieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const listId = `${inputId}-countries`
  const fallback = countries.find((country) => country.code === defaultCountry) ?? countries[0]

  const [state, setState] = useState(() =>
    defaultValue || value ? parseE164(value ?? defaultValue, countries, defaultCountry) : { country: fallback, raw: '' },
  )
  // Controlled: the value decides the digits, and the country unless the current one gives the same number.
  const current =
    value === undefined || value === toE164(state.country, state.raw)
      ? state
      : value === ''
        ? { country: state.country, raw: '' }
        : parseE164(value, countries, state.country.code)
  const { country, raw } = current

  const update = (next: { country: PhoneCountry; raw: string }) => {
    setState(next)
    onChange?.(toE164(next.country, next.raw), { country: next.country, national: next.raw })
  }

  const names = useMemo(() => {
    let display: Intl.DisplayNames | undefined
    try {
      display = new Intl.DisplayNames([locale], { type: 'region' })
    } catch {
      display = undefined
    }
    return new Map(countries.map((c) => [c.code, c.code === 'ZZ' ? otherCountryText : (display?.of(c.code) ?? c.code)]))
  }, [countries, locale, otherCountryText])
  const nameOf = (c: PhoneCountry) => names.get(c.code) ?? c.code

  // The country picker.
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const shown = countries.filter((c) => !query.trim() || matchesAll(`${nameOf(c)} +${c.dial} ${c.code}`, query))
  useClickAway(popupRef, () => setOpen(false), { enabled: open, ignore: [buttonRef.current] })

  const openPicker = () => {
    setQuery('')
    setActive(Math.max(0, countries.indexOf(country)))
    setOpen(true)
  }
  const close = (refocus: boolean) => {
    setOpen(false)
    if (refocus) buttonRef.current?.focus()
  }
  const pick = (picked: PhoneCountry | undefined) => {
    if (!picked) return
    // The digits stay; they are fitted into the new country's mask.
    update({ country: picked, raw: unmask(picked.mask, raw) })
    setOpen(false)
    document.getElementById(inputId)?.focus()
  }
  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const key = event.key
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault()
      const step = key === 'ArrowDown' ? 1 : -1
      setActive((index) => (shown.length ? (index + step + shown.length) % shown.length : 0))
    } else if (key === 'Enter') {
      event.preventDefault()
      pick(shown[active])
    } else if (key === 'Escape') {
      event.preventDefault()
      close(true)
    } else if (key === 'Tab') close(false)
  }

  // A pasted international number ("+351 912 345 678" or "00351…") picks its country.
  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData('text').trim()
    if (!/^(\+|00)/.test(text)) return
    event.preventDefault()
    const parsed = parseE164(text.replace(/^00/, '+'), countries, country.code)
    update({ country: parsed.country, raw: unmask(parsed.country.mask, parsed.raw) })
  }

  const picker = (
    <span className="relative inline-flex">
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${countryLabel}: ${nameOf(country)}${country.dial ? ` +${country.dial}` : ''}`}
        onClick={() => (open ? close(false) : openPicker())}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault()
            openPicker()
          }
        }}
        className="-ml-1.5 inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-1.5 font-bold text-foreground tabular-nums hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed"
      >
        <span aria-hidden="true" className="text-lg leading-none">
          {flagOf(country.code)}
        </span>
        {country.dial && <span className={size === 'small' ? 'text-sm' : 'text-base'}>+{country.dial}</span>}
        <CaretDownIcon aria-hidden="true" className={cn('size-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
    </span>
  )

  return (
    <div className={cn('relative', field.fullWidth ? 'w-full' : 'w-full max-w-xs', className)}>
      <TextField
        {...field}
        id={inputId}
        size={size}
        type="tel"
        autoComplete="tel"
        disabled={disabled}
        mask={country.mask}
        value={formatMasked(country.mask, raw)}
        placeholder={country.example}
        onValueChange={(nextRaw) => update({ country, raw: nextRaw })}
        onPaste={onPaste}
        startAdornment={picker}
        inputClassName="pl-2.5"
      />
      {name && <input type="hidden" name={name} value={toE164(country, raw)} />}
      {open && (
        <div
          ref={popupRef}
          role="dialog"
          aria-label={countryLabel}
          className="absolute left-0 z-30 mt-1 w-72 max-w-[calc(100vw-1rem)] rounded-xl border-2 border-border bg-popover p-1 text-popover-foreground shadow-md"
        >
          <div className="flex items-center gap-2 rounded-lg border-2 border-input px-2 focus-within:border-primary">
            <MagnifyingGlassIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <input
              // The search is the first thing a user wants once the list opens.
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={shown[active] ? `${listId}-${shown[active].code}` : undefined}
              aria-label={searchLabel}
              placeholder={searchLabel}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActive(0)
              }}
              onKeyDown={onSearchKeyDown}
              className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <MenuList id={listId} aria-label={countryLabel} floating={false} className="mt-1 max-h-60 border-0 p-0 shadow-none">
            {shown.length === 0 && <MenuListEmpty>{noOptionsText}</MenuListEmpty>}
            {shown.map((c, index) => (
              <MenuItem
                key={c.code}
                id={`${listId}-${c.code}`}
                active={index === active}
                chosen={c.code === country.code}
                icon={
                  <span aria-hidden="true" className="text-lg leading-none">
                    {flagOf(c.code)}
                  </span>
                }
                onSelect={() => pick(c)}
                onMouseEnter={() => setActive(index)}
              >
                {/* MenuItem puts its content in one truncating span: a flex row inside keeps the code at the end. */}
                <span className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate">
                    <Highlight text={nameOf(c)} query={query} />
                  </span>
                  {c.dial && <span className="shrink-0 font-normal text-muted-foreground tabular-nums">+{c.dial}</span>}
                </span>
              </MenuItem>
            ))}
          </MenuList>
        </div>
      )}
      <MenuListStatus>{open && shown.length === 0 ? noOptionsText : ''}</MenuListStatus>
    </div>
  )
}

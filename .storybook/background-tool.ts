import { Palette } from '@phosphor-icons/react'
import { type ChangeEvent, createElement, type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Button, PopoverProvider } from 'storybook/internal/components'
import { useGlobals } from 'storybook/manager-api'
import { suggestions, toHex } from './backgrounds'
import { tokens } from './theme'

function BackgroundPanel() {
  const [globals, updateGlobals] = useGlobals()
  const mode = globals.theme === 'dark' ? 'dark' : 'light'
  const value = String(globals.background ?? '')
  const hex = toHex(value) ?? tokens[mode][value] ?? tokens[mode].background
  // What is being picked or typed, until it is applied.
  const [picking, setPicking] = useState<string>()
  const [draft, setDraft] = useState<string>()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const apply = (background: string) => {
    clearTimeout(timer.current)
    setPicking(undefined)
    setDraft(undefined)
    updateGlobals({ background })
  }
  // The picker reports every move of the pointer, and each change renders all the examples again.
  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const colour = event.target.value
    setPicking(colour)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => apply(colour), 150)
  }
  const commit = () => {
    if (draft === undefined) return
    const typed = toHex(draft)
    if (typed) apply(typed)
    else setDraft(undefined)
  }

  return createElement(
    'div',
    { className: 'background-panel' },
    createElement(
      'div',
      { role: 'group', 'aria-label': 'Suggestions', className: 'background-swatches' },
      Object.entries(suggestions).map(([name, label]) =>
        createElement('button', {
          key: name,
          type: 'button',
          title: label,
          'aria-label': label,
          'aria-pressed': value === name,
          style: { background: tokens[mode][name] },
          onClick: () => apply(name),
        }),
      ),
    ),
    createElement(
      'div',
      { className: 'background-custom' },
      createElement('input', { type: 'color', 'aria-label': 'Pick a colour', value: picking ?? hex, onChange: pick }),
      createElement('input', {
        type: 'text',
        'aria-label': 'Hex colour',
        spellCheck: false,
        value: draft ?? picking ?? hex,
        onChange: (event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value),
        onBlur: commit,
        onKeyDown: (event: KeyboardEvent) => event.key === 'Enter' && commit(),
      }),
      createElement(
        Button,
        { variant: 'ghost', padding: 'small', ariaLabel: false, disabled: value === '', onClick: () => apply('') },
        'Reset',
      ),
    ),
  )
}

/** Replaces Storybook's list of two backgrounds: the theme's colours as suggestions, and any other colour. */
export function BackgroundTool() {
  const [globals] = useGlobals()
  return createElement(
    PopoverProvider,
    { ariaLabel: 'Preview background', placement: 'bottom-start', hasChrome: false, popover: createElement(BackgroundPanel) },
    createElement(
      Button,
      { variant: 'ghost', padding: 'small', ariaLabel: 'Preview background', active: Boolean(globals.background) },
      createElement(Palette, { size: 16, weight: 'bold' }),
    ),
  )
}

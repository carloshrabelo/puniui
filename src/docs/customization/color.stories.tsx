import type { Meta, StoryObj } from '@storybook/react-vite'
import { contrast, token } from '../_shared/theme-tokens'

const value = (name: string, mode: 'light' | 'dark') => {
  const t = token(name)
  return (mode === 'dark' ? t?.dark : undefined) ?? t?.light ?? '#000000'
}

const ratio = (fg: string, bg: string) => `${contrast(fg, bg).toFixed(1)}:1`

const roles = [
  ['primary', 'Main actions, the current item, focus'],
  ['secondary', 'Second buttons: white with cyan text'],
  ['destructive', 'Errors and destructive actions'],
  ['muted', 'Quiet backgrounds and secondary text'],
  ['neutral', 'Neutral chips and skeletons'],
  ['badge', 'Counters on buttons, the primary unless set'],
] as const

/** The theme's main colours: each surface with its foreground, in both modes. */
function Palette() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {(['light', 'dark'] as const).map((mode) => (
        <div
          key={mode}
          className="flex flex-col gap-2 rounded-2xl p-4"
          style={{ background: value('background', mode), color: value('foreground', mode) }}
        >
          <p className="m-0 text-xs font-bold tracking-wide uppercase">{mode}</p>
          {roles.map(([name, role]) => {
            const bg = value(name, mode)
            const fg = value(`${name}-foreground`, mode)
            return (
              <div key={name} className="flex items-center gap-3 rounded-xl px-3 py-2" style={{ background: bg, color: fg }}>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-xs font-bold">--{name}</span>
                  <span className="block text-xs">{role}</span>
                </span>
                <span className="shrink-0 font-mono text-xs">{ratio(fg, bg)}</span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

const statuses = ['primary', 'destructive', 'success', 'warning', 'info'] as const

/** Each status colour as a fill (with its foreground and 3D base) and as text (its ink), with the measured contrast. */
function StatusColours() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {(['light', 'dark'] as const).map((mode) => {
        const background = value('background', mode)
        const card = value('card', mode)
        return (
          <div key={mode} className="flex flex-col gap-3 rounded-2xl p-4" style={{ background, color: value('foreground', mode) }}>
            <p className="m-0 text-xs font-bold tracking-wide uppercase">{mode}</p>
            {statuses.map((name) => {
              const fill = value(name, mode)
              const fg = value(`${name}-foreground`, mode)
              const ink = value(`${name}-ink`, mode)
              return (
                <div key={name} className="flex flex-wrap items-center gap-3">
                  <span
                    className="inline-flex h-9 w-28 shrink-0 items-center justify-center rounded-xl text-xs font-bold"
                    style={{ background: fill, color: fg, boxShadow: `0 4px 0 ${value(`${name}-shadow`, mode)}` }}
                  >
                    {name} {ratio(fg, fill)}
                  </span>
                  <span className="text-sm font-bold" style={{ color: ink }}>
                    -ink {ratio(ink, background)}
                  </span>
                  <span className="text-xs" style={{ color: value('muted-foreground', mode) }}>
                    on a card {ratio(ink, card)}
                  </span>
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

const meta = {
  title: 'Customization/Color',
  component: Palette,
  tags: ['beta'],
} satisfies Meta<typeof Palette>

export default meta
type Story = StoryObj<typeof meta>

export const Main: Story = {}

export const Status: Story = { render: () => <StatusColours /> }

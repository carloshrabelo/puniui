// Live swatches of the theme's CSS variables, for the Palette page. Not a story file.
import { useEffect, useRef, useState } from 'react'

/** A token's swatch with the value the browser resolves for it, so the page always shows the theme as it is. */
function Swatch({ token, text }: { token: string; text?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [value, setValue] = useState('')
  useEffect(() => {
    if (ref.current) setValue(getComputedStyle(ref.current).getPropertyValue(`--${token}`).trim())
  }, [token])
  return (
    <div ref={ref} className="flex flex-wrap items-center gap-3">
      <div
        className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-border text-sm font-bold"
        style={{ background: `var(--${token})`, color: text ? `var(--${text})` : undefined }}
      >
        {text ? 'Aa' : null}
      </div>
      <div className="min-w-0">
        <code className="block truncate text-xs">--{token}</code>
        <span className="font-mono text-xs text-muted-foreground">{value}</span>
      </div>
    </div>
  )
}

export type SwatchGroup = { title: string; tokens: readonly (readonly [token: string, text?: string])[] }

/** The same groups in light and dark, side by side. */
export function Palette({ groups }: { groups: readonly SwatchGroup[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(['light', 'dark'] as const).map((mode) => (
        <div key={mode} className={mode === 'dark' ? 'dark' : ''}>
          <div className="flex flex-col gap-4 rounded-2xl border-2 border-border bg-background p-4 text-foreground">
            <p className="m-0 text-xs font-extrabold tracking-widest text-muted-foreground uppercase">{mode}</p>
            {groups.map((group) => (
              <div key={group.title} className="flex flex-col gap-2">
                <p className="m-0 text-sm font-bold">{group.title}</p>
                {group.tokens.map(([token, text]) => (
                  <Swatch key={token} token={token} text={text} />
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

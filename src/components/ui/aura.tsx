import type { CSSProperties, HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

const variants = ['single', 'dual', 'rainbow', 'holo', 'gold', 'silver', 'glow'] as const

const colors = {
  primary: 'var(--primary)',
  badge: 'var(--badge)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  info: 'var(--info)',
  error: 'var(--destructive)',
}

export type AuraProps = HTMLAttributes<HTMLDivElement> & {
  /**
   * `single` and `dual`: one or two lights that turn around the element. `rainbow`, `holo`, `gold` and `silver`: the
   * same with their own colours. `glow`: a halo that breathes in place.
   */
  variant?: (typeof variants)[number]
  /** Colour of the light in `single`, `dual` and `glow`, from the theme. */
  color?: keyof typeof colors
  /**
   * The soft light around the element. Without it, the light stays on the element's own border: a discreet beam that
   * is cheaper to draw.
   */
  halo?: boolean
  /** Width of the solid ring: 1, 2 or 4 pixels. It is outside the element, or on its border without the halo. */
  size?: 'small' | 'medium' | 'large'
  /** Length of the light in `single`, as a share of the turn (0–1). */
  length?: number
  /** Seconds for one turn, or one breath with `glow`. Default: 6, and 20 with `holo`. */
  duration?: number
  /** Stops the light (it also stops when the user asked for less motion). */
  paused?: boolean
}

const rings = { small: 1, medium: 2, large: 4 }

// Idea and gradients from daisyUI's Aura (MIT), https://daisyui.com/components/aura/
const lights: Record<(typeof variants)[number], (color: string, length: number) => string> = {
  single: (color, length) =>
    `conic-gradient(from var(--aura-angle), transparent ${(1 - Math.min(1, Math.max(0.02, length))) * 100}%, ${color})`,
  dual: (color) => `repeating-conic-gradient(from var(--aura-angle), transparent 0% 40%, ${color} 50%)`,
  rainbow: () =>
    'conic-gradient(from var(--aura-angle) in oklch longer hue, transparent 10%, oklch(80% 0.15 0deg), oklch(80% 0.15 360deg), transparent 90%)',
  holo: () =>
    'repeating-conic-gradient(from var(--aura-angle), oklch(0.82 0.17 327), oklch(0.75 0.12 274), oklch(0.82 0.11 191), oklch(0.91 0.11 105), oklch(0.88 0.08 68), oklch(0.82 0.17 327) 10%)',
  gold: () =>
    'repeating-conic-gradient(from var(--aura-angle), oklch(0.66 0.186 72), oklch(0.96 0.077 103), oklch(0.72 0.169 82), oklch(0.96 0.079 103), oklch(0.61 0.118 76), oklch(0.66 0.186 72) 50%)',
  silver: () =>
    'repeating-conic-gradient(from var(--aura-angle), oklch(0.3 0 0), oklch(0.9 0 0), oklch(0.6 0 0), oklch(0.9 0 0), oklch(0.5 0 0), oklch(0.3 0 0) 50%)',
  glow: (color) => `radial-gradient(closest-corner at center, ${color}, transparent 90%)`,
}

// The same light three times: a sharp ring, and two blurred copies that make the halo. With `glow`, the copies breathe
// up to the peak values.
const layers = [
  { opacity: 1, blur: 0, peakOpacity: 1, peakBlur: 0 },
  { opacity: 0.7, blur: 4, peakOpacity: 1, peakBlur: 12 },
  { opacity: 0.3, blur: 16, peakOpacity: 0.6, peakBlur: 24 },
]
// Without the halo, only the ring is left, so it is the one that breathes.
const ring = [{ opacity: 0.3, blur: 0, peakOpacity: 1, peakBlur: 0 }]

// Shows only the padding of the element: a ring as wide as it.
const ringMask: CSSProperties = {
  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
  // The standard property last, so browsers that have it use it.
  mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
}

// The keyframes and the `--aura-angle` property live in theme.css: a <style> element here would break under a strict CSP.

/**
 * A light around an element, for the one thing on the page that should stand out. It spills out as a soft halo, or stays
 * on the border with `halo={false}`. Give it the child's rounding (`className="rounded-2xl"`). It takes no space, like a
 * shadow, and with the halo the child needs a solid background: the light is behind it.
 */
export function Aura({
  variant = 'single',
  color = 'primary',
  halo = true,
  size = 'medium',
  length = 0.375,
  duration = variant === 'holo' ? 20 : 6,
  paused = false,
  className,
  children,
  ...props
}: AuraProps) {
  const breathes = variant === 'glow'
  const light = breathes && !halo ? `linear-gradient(${colors[color]} 0 0)` : lights[variant](colors[color], length)
  const place: CSSProperties = halo ? { inset: -rings[size] } : { inset: 0, padding: rings[size], ...ringMask }
  return (
    <div className={cn('relative isolate', className)} {...props}>
      {(halo ? layers : breathes ? ring : layers.slice(0, 1)).map((layer) => (
        <span
          key={layer.blur}
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute rounded-[inherit] motion-reduce:[animation-play-state:paused]',
            halo ? '-z-10' : 'z-10',
            paused && '[animation-play-state:paused]',
          )}
          style={
            {
              ...place,
              backgroundImage: light,
              opacity: layer.opacity,
              filter: halo ? `blur(${layer.blur}px)` : undefined,
              '--aura-peak-opacity': layer.peakOpacity,
              '--aura-peak-blur': `${layer.peakBlur}px`,
              // Not the `animation` shorthand: inline, it would undo the paused classes.
              animationName: breathes ? 'puni-aura-glow' : 'puni-aura-turn',
              animationDuration: `${duration}s`,
              animationTimingFunction: breathes ? 'ease-in-out' : 'linear',
              animationIterationCount: 'infinite',
            } as CSSProperties & Record<`--${string}`, string | number>
          }
        />
      ))}
      {children}
    </div>
  )
}

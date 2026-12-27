import { cn } from '../../lib/utils'

// The logo candidates shown on the "Logo options" page. Files are in public/brand/options/.
type Score = 1 | 2 | 3

export type Concept = {
  slug: string
  name: string
  idea: string
  pros: string
  cons: string
  current?: boolean
  /** Legibility at 16px, uniqueness, fit with the 3D buttons, works in one colour. */
  scores: { small: Score; unique: Score; fit: Score; mono: Score }
}

export const concepts: Concept[] = [
  {
    slug: 'soft-button',
    name: 'Soft button',
    idea: 'A "P" on a rounded button with the 3D base of the PuniUI buttons and the pink dot of the counters.',
    pros: 'Crisp at 16px; reads as a button, the core of the lib.',
    cons: 'A letter on a rounded square is a common app-icon shape.',
    current: true,
    scores: { small: 3, unique: 1, fit: 3, mono: 3 },
  },
  {
    slug: 'mascot',
    name: 'Mascot',
    idea: 'A squishy, smiling blob: "puni" as a character.',
    pros: 'The most playful and memorable; great for stickers and empty states.',
    cons: 'The face turns to dots at 16px; no letter, so it says nothing about the name.',
    scores: { small: 1, unique: 3, fit: 2, mono: 2 },
  },
  {
    slug: 'pu-button',
    name: 'Pu button',
    idea: 'The first two letters, "Pu", on a wide soft button.',
    pros: 'Spells the start of the name; same family as the buttons.',
    cons: 'Two letters get thin at 16px.',
    scores: { small: 2, unique: 2, fit: 3, mono: 3 },
  },
  {
    slug: 'squish',
    name: 'Squish',
    idea: 'A button caught mid-press: wider than its base, with little lines where it was tapped.',
    pros: 'Shows the "press" feel of the components in one image.',
    cons: 'The tap lines vanish at 16px; the favicon is then a plain "P" pill.',
    scores: { small: 2, unique: 3, fit: 3, mono: 2 },
  },
  {
    slug: 'mochi',
    name: 'Mochi drop',
    idea: 'A soft jelly drop sitting on its own shadow, with a "p" inside.',
    pros: 'Soft and friendly; the drop is easy to spot in a row of tabs.',
    cons: 'A drop hints at water or colour tools more than at UI.',
    scores: { small: 3, unique: 2, fit: 2, mono: 3 },
  },
  {
    slug: 'blocks',
    name: 'UI blocks',
    idea: 'A chunky "U" and a pink "i" built like two soft blocks with a 3D base.',
    pros: 'Says "UI" at a glance; strong at every size.',
    cons: 'Drops the "Puni" part; the pink "i" alone is thin in one colour.',
    scores: { small: 3, unique: 2, fit: 3, mono: 2 },
  },
  {
    slug: 'bubble',
    name: 'Bubble',
    idea: 'A rounded speech bubble with a "P" and a pink text cursor.',
    pros: 'Hints at inputs and typing; distinctive tail shape.',
    cons: 'A speech bubble suggests chat apps.',
    scores: { small: 3, unique: 2, fit: 2, mono: 3 },
  },
  {
    slug: 'monogram',
    name: 'pu monogram',
    idea: 'Lowercase "pu" in thick rounded strokes on a soft coin.',
    pros: 'Rounded and calm; the circle sits well next to avatars and badges.',
    cons: 'Two letters in a circle are less crisp at 16px than one.',
    scores: { small: 2, unique: 2, fit: 2, mono: 3 },
  },
  {
    slug: 'switch',
    name: 'Switch',
    idea: 'A toggle switch turned on, with a knob shaped like the bowl of a "p".',
    pros: 'Unmistakably a UI kit; a simple, bold shape that survives 16px.',
    cons: 'The "p" is only a hint; could be read as any settings icon.',
    scores: { small: 3, unique: 2, fit: 3, mono: 3 },
  },
  {
    slug: 'squishy-i',
    name: 'Squishy i',
    idea: 'The "i" of PuniUI with its dot as a big pink jelly button.',
    pros: 'Fun and different; the pink dot can become the whole identity.',
    cons: 'Narrow, so it looks small in square slots; an "i" also means "info".',
    scores: { small: 2, unique: 3, fit: 2, mono: 1 },
  },
]

const src = (slug: string) => `./brand/options/${slug}.svg`

function Wordmark({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <span className={cn('font-display font-semibold tracking-tight', className)}>
      Puni<span className={dark === undefined ? 'text-[#6d3fd9] dark:text-[#c98af5]' : dark ? 'text-[#c98af5]' : 'text-[#6d3fd9]'}>UI</span>
    </span>
  )
}

/** One candidate: the mark on light and dark, the lockup, the favicon sizes and an honest verdict. */
export function ConceptCard({ concept }: { concept: Concept }) {
  const { slug, name, idea, pros, cons, current } = concept
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border-2 border-b-4 border-border bg-card text-card-foreground">
      <div className="grid grid-cols-2">
        <div className="flex items-center justify-center bg-[#f7f7f7] p-6">
          <img src={src(slug)} alt="" width={96} height={96} />
        </div>
        <div className="flex items-center justify-center bg-[#131f24] p-6">
          <img src={src(slug)} alt="" width={96} height={96} />
        </div>
      </div>
      <div className="flex items-center gap-3 border-y-2 border-border bg-[#f7f7f7] px-4 py-3 text-[#4b4b4b]">
        <img src={src(slug)} alt="" width={36} height={36} />
        <Wordmark className="text-2xl" dark={false} />
        <span className="ml-auto flex items-end gap-2" aria-label="Favicon sizes">
          <img src={src(slug)} alt="" width={32} height={32} />
          <img src={src(slug)} alt="" width={16} height={16} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 text-sm">
        <h3 className="m-0 flex items-center gap-2 text-base">
          {name}
          {current && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary-ink">Current</span>}
        </h3>
        <p className="m-0 text-muted-foreground">{idea}</p>
        <p className="m-0">
          <span className="font-bold text-success-ink">+ </span>
          {pros}
        </p>
        <p className="m-0">
          <span className="font-bold text-destructive-ink">− </span>
          {cons}
        </p>
      </div>
    </article>
  )
}

export function ConceptGrid() {
  return (
    <div className="not-prose grid gap-4 sm:grid-cols-2">
      {concepts.map((concept) => (
        <ConceptCard key={concept.slug} concept={concept} />
      ))}
    </div>
  )
}

/** Each candidate in context: a browser tab with the favicon, and the Storybook sidebar header with the lockup. */
export function InContext() {
  return (
    <div className="not-prose grid gap-3 sm:grid-cols-2">
      {concepts.map(({ slug, name }) => (
        <div key={slug} className="overflow-hidden rounded-xl border-2 border-border">
          <div className="flex items-end gap-1 bg-[#dfe3e8] px-2 pt-2 dark:bg-[#0c1418]">
            <span className="flex max-w-56 items-center gap-2 rounded-t-lg bg-white px-3 py-1.5 text-xs text-[#4b4b4b] dark:bg-[#202f36] dark:text-[#f1f7fb]">
              <img src={src(slug)} alt="" width={16} height={16} />
              <span className="truncate">Button · PuniUI</span>
            </span>
          </div>
          <div className="flex items-center gap-2.5 bg-[#f7f7f7] px-4 py-3 text-[#4b4b4b] dark:bg-[#131f24] dark:text-[#f1f7fb]">
            <img src={src(slug)} alt="" width={28} height={28} />
            <Wordmark className="text-lg" />
            <span className="ml-auto text-xs text-muted-foreground">{name}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

const dots = (score: Score, label: string) => (
  <span role="img" aria-label={`${label}: ${score} of 3`} className="inline-flex gap-1">
    {[1, 2, 3].map((n) => (
      <span key={n} className={cn('size-2.5 rounded-full', n <= score ? 'bg-primary' : 'bg-border')} />
    ))}
  </span>
)

export function Comparison() {
  return (
    <table>
      <thead>
        <tr>
          <th>Option</th>
          <th>Legible at 16px</th>
          <th>Unique</th>
          <th>Fits the lib</th>
          <th>Works in one colour</th>
        </tr>
      </thead>
      <tbody>
        {concepts.map(({ slug, name, current, scores }) => (
          <tr key={slug}>
            <td>
              <span className="inline-flex items-center gap-2">
                <img src={src(slug)} alt="" width={20} height={20} />
                {name}
                {current && ' (current)'}
              </span>
            </td>
            <td>{dots(scores.small, 'Legible at 16px')}</td>
            <td>{dots(scores.unique, 'Unique')}</td>
            <td>{dots(scores.fit, 'Fits the lib')}</td>
            <td>{dots(scores.mono, 'Works in one colour')}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

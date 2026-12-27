// Self-contained picture placeholders for the layout and lab stories (no network images).

const palettes = [
  ['#6d3fd9', '#c98af5'],
  ['#1769aa', '#7cc8f8'],
  ['#2b7a3b', '#6fdc8c'],
  ['#d9a400', '#ffd54f'],
  ['#c62828', '#ff8a80'],
  ['#e04fd6', '#141450'],
]

/** A coloured gradient with a simple dancing figure, standing in for a photo. */
export function Picture({ label, index, height, className }: { label: string; index: number; height?: number; className?: string }) {
  const [from, to] = palettes[index % palettes.length]
  return (
    <div
      role="img"
      aria-label={label}
      className={`flex size-full items-center justify-center ${className ?? ''}`}
      style={{ background: `linear-gradient(${135 + index * 30}deg, ${from}, ${to})`, height }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-10 text-white/80"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
      >
        <circle cx="12" cy="5" r="2" fill="currentColor" />
        <path d="M12 8v6l-3 6M12 14l3 6M7 10l5-2 5 3" />
      </svg>
    </div>
  )
}

export const events = [
  'Salsa night',
  'Bachata workshop',
  'Kizomba social',
  'Forró on the beach',
  'Tango milonga',
  'Zouk weekend',
  'Swing jam',
  'Semba class',
  'Festival opening',
]

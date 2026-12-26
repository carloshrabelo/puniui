// Self-contained pictures for the image stories: SVG data URLs, so the docs need no network.

const palettes = [
  ['#6d3fd9', '#c98af5'],
  ['#1769aa', '#7cc8f8'],
  ['#2b7a3b', '#6fdc8c'],
  ['#d9a400', '#ffd54f'],
  ['#c62828', '#ff8a80'],
  ['#e04fd6', '#141450'],
]

/** A gradient "photo" with a dancing figure, `width`×`height` px. */
export function photo(index: number, width = 800, height = 600) {
  const [from, to] = palettes[index % palettes.length]
  const cx = width / 2
  const cy = height / 2
  const s = Math.min(width, height) / 6
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="${width}" height="${height}" fill="url(#g)"/><g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="${s / 6}" stroke-linecap="round"><circle cx="${cx}" cy="${cy - s * 1.2}" r="${s / 3}" fill="#fff"/><path d="M${cx} ${cy - s * 0.6}v${s * 1.2}l${-s * 0.6} ${s * 1.2}M${cx} ${cy + s * 0.6}l${s * 0.6} ${s * 1.2}M${cx - s} ${cy - s * 0.2}l${s} ${-s * 0.4} ${s} ${s * 0.6}"/></g></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export const photoAlts = [
  'Couples dancing salsa at the Miradouro',
  'A bachata workshop in a bright studio',
  'Forró in the park at sunset',
  'A kizomba social under warm lights',
  'The zouk intensive group photo',
  'Festival opening night on the main stage',
]

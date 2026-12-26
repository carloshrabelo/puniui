import type { Segment } from './segments'
import type { TextRange } from './types'

// The editable element is a view of the text: it is redrawn from the segments, and read back as text. Positions are
// counted in characters of the text, so a chip counts as the text it stands for (`@ana.lima`), not what it shows.

/**
 * Zero-width space after a chip that ends a line, and after a final line break: without it the caret cannot stop
 * there. It is not part of the text.
 */
export const ANCHOR = '\u200B'
const CHIP_ATTR = 'data-rte-chip'
const MARK_ATTR = 'data-rte-mark'

/** Classes of every chip; the decoration adds its own. */
export const CHIP_CLASS = 'mx-px inline-block cursor-default align-baseline select-none'

export const isChip = (node: Node | null): node is HTMLElement => node instanceof HTMLElement && node.hasAttribute(CHIP_ATTR)

/** The chip that holds the node (or is it), if any. */
const chipOf = (node: Node | null): HTMLElement | null => {
  const element = node instanceof HTMLElement ? node : (node?.parentElement ?? null)
  return element?.closest<HTMLElement>(`[${CHIP_ATTR}]`) ?? null
}

type Planned = { type: 'text'; data: string } | { type: 'mark'; data: string; className: string } | { type: 'chip'; segment: Segment }

/** The nodes the segments become, with the anchors in place. */
function plan(segments: readonly Segment[], text: string): Planned[] {
  const out: Planned[] = []
  const pushText = (data: string) => {
    const last = out[out.length - 1]
    if (last?.type === 'text') last.data += data
    else out.push({ type: 'text', data })
  }
  segments.forEach((segment, index) => {
    if (segment.chip) {
      out.push({ type: 'chip', segment })
      const next = segments[index + 1]
      if (!next || next.chip || next.text.startsWith('\n')) pushText(ANCHOR)
    } else if (segment.className) out.push({ type: 'mark', data: segment.text, className: segment.className })
    else pushText(segment.text)
  })
  if (text.endsWith('\n')) pushText(ANCHOR)
  return out
}

function createChip({ chip, text, className }: Segment): HTMLSpanElement {
  const element = document.createElement('span')
  element.setAttribute(CHIP_ATTR, '')
  element.contentEditable = 'false'
  element.dataset.text = text
  element.className = [CHIP_CLASS, chip?.className, className].filter(Boolean).join(' ')
  if (chip?.title) element.title = chip.title
  for (const [key, value] of Object.entries(chip?.data ?? {})) element.dataset[key] = value
  element.textContent = chip?.display ?? text
  return element
}

const sameChip = (node: Node, segment: Segment) =>
  isChip(node) &&
  node.dataset.text === segment.text &&
  node.textContent === (segment.chip?.display ?? segment.text) &&
  node.className === [CHIP_CLASS, segment.chip?.className, segment.className].filter(Boolean).join(' ') &&
  (node.title || undefined) === segment.chip?.title &&
  Object.entries(segment.chip?.data ?? {}).every(([key, value]) => node.dataset[key] === value)

/** Whether the element already shows the segments: then it is left alone (and so are the caret and the spellchecker). */
function matches(root: HTMLElement, planned: readonly Planned[]): boolean {
  const nodes = root.childNodes
  if (nodes.length !== planned.length) return false
  return planned.every((item, index) => {
    const node = nodes[index]
    if (item.type === 'text') return node.nodeType === Node.TEXT_NODE && (node as Text).data === item.data
    if (item.type === 'mark')
      return (
        node instanceof HTMLElement &&
        node.hasAttribute(MARK_ATTR) &&
        node.className === item.className &&
        node.childNodes.length === 1 &&
        node.firstChild?.nodeType === Node.TEXT_NODE &&
        node.textContent === item.data
      )
    return sameChip(node, item.segment)
  })
}

/** Draws the segments in the element, unless it already shows them. Returns whether anything changed. */
export function render(root: HTMLElement, segments: readonly Segment[], text: string): boolean {
  const planned = plan(segments, text)
  if (matches(root, planned)) return false
  root.replaceChildren(
    ...planned.map((item) => {
      if (item.type === 'text') return document.createTextNode(item.data)
      if (item.type === 'chip') return createChip(item.segment)
      const mark = document.createElement('span')
      mark.setAttribute(MARK_ATTR, '')
      mark.className = item.className
      mark.textContent = item.data
      return mark
    }),
  )
  return true
}

/** The text the element shows: chips become their text, <br> and blocks (added by some browsers) line breaks. */
export function serialize(root: Node): string {
  let out = ''
  for (const child of root.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) out += (child as Text).data
    else if (isChip(child)) out += child.dataset.text ?? ''
    else if (child.nodeName === 'BR') out += '\n'
    else if (child.nodeName === 'DIV' || child.nodeName === 'P') out += `${out && !out.endsWith('\n') ? '\n' : ''}${serialize(child)}`
    else out += serialize(child)
  }
  return out.replaceAll(ANCHOR, '').replaceAll('\u00A0', ' ')
}

type Unit = { node: Node; length: number }

/** The pieces of the element in order: text nodes outside chips, chips and line breaks, with their length in the text. */
function units(root: HTMLElement): Unit[] {
  const out: Unit[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: (node) =>
      node.parentElement?.closest(`[${CHIP_ATTR}]`) && !isChip(node)
        ? NodeFilter.FILTER_REJECT
        : node.nodeType === Node.TEXT_NODE || isChip(node) || node.nodeName === 'BR'
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_SKIP,
  })
  while (walker.nextNode()) {
    const node = walker.currentNode
    const length =
      node.nodeType === Node.TEXT_NODE
        ? (node as Text).data.replaceAll(ANCHOR, '').length
        : isChip(node)
          ? (node.dataset.text ?? '').length
          : 1
    out.push({ node, length })
  }
  return out
}

/** Characters of the text node before `offset`, without the anchors. */
const cleanOffset = (node: Text, offset: number) => node.data.slice(0, offset).replaceAll(ANCHOR, '').length

/** The offset in the text node for a position without the anchors (after any anchor at that point). */
function rawOffset(node: Text, clean: number): number {
  let seen = 0
  for (let i = 0; i < node.data.length; i++) {
    if (node.data[i] === ANCHOR) continue
    if (seen === clean) return i
    seen += 1
  }
  return node.data.length
}

const indexIn = (node: Node) => [...node.parentNode!.childNodes].indexOf(node as ChildNode)

/** The position of the DOM point (node, offset) in the text. A point inside a chip counts as after it. */
export function textOffset(root: HTMLElement, node: Node, offset: number): number {
  const chip = chipOf(node)
  if (chip && root.contains(chip)) return textOffset(root, chip.parentNode!, indexIn(chip) + 1)
  const point = document.createRange()
  point.setStart(node, offset)
  let total = 0
  for (const unit of units(root)) {
    if (unit.node.nodeType === Node.TEXT_NODE) {
      const data = unit.node as Text
      if (point.comparePoint(data, data.length) <= 0) total += unit.length
      else return point.startContainer === data ? total + cleanOffset(data, point.startOffset) : total
    } else {
      if (point.comparePoint(unit.node.parentNode!, indexIn(unit.node) + 1) <= 0) total += unit.length
      else return total
    }
  }
  return total
}

/** The DOM point at a position of the text (the end of the text when past it). */
export function pointAt(root: HTMLElement, offset: number): { node: Node; offset: number } {
  const all = units(root)
  let total = 0
  for (let i = 0; i < all.length; i++) {
    const unit = all[i]
    if (unit.node.nodeType === Node.TEXT_NODE && offset <= total + unit.length)
      return { node: unit.node, offset: rawOffset(unit.node as Text, offset - total) }
    total += unit.length
    if (unit.node.nodeType !== Node.TEXT_NODE && offset <= total) {
      // Right after a chip: in the text node that follows it (after its anchor), where the caret shows best.
      const next = all[i + 1]
      if (next?.node.nodeType === Node.TEXT_NODE && next.node.previousSibling === unit.node)
        return { node: next.node, offset: rawOffset(next.node as Text, 0) }
      return { node: unit.node.parentNode!, offset: indexIn(unit.node) + 1 }
    }
  }
  return { node: root, offset: root.childNodes.length }
}

/** The selection inside the element, in positions of the text; null when it is elsewhere. */
export function readSelection(root: HTMLElement): TextRange | null {
  const selection = document.getSelection()
  if (!selection?.rangeCount || !root.contains(selection.anchorNode) || !root.contains(selection.focusNode)) return null
  const anchor = textOffset(root, selection.anchorNode!, selection.anchorOffset)
  const focus = textOffset(root, selection.focusNode!, selection.focusOffset)
  return { start: Math.min(anchor, focus), end: Math.max(anchor, focus) }
}

/** Selects a piece of the text (or puts the caret at `start` when `end` is the same). */
export function writeSelection(root: HTMLElement, { start, end }: TextRange) {
  const selection = document.getSelection()
  if (!selection) return
  const from = pointAt(root, start)
  const to = start === end ? from : pointAt(root, end)
  selection.setBaseAndExtent(from.node, from.offset, to.node, to.offset)
}

/** Where the caret is on screen (for the suggestions), or null. */
export function caretRect(): DOMRect | null {
  const selection = document.getSelection()
  if (!selection?.rangeCount) return null
  const range = selection.getRangeAt(0)
  const rect = range.getClientRects()[0] ?? range.getBoundingClientRect()
  if (rect.width || rect.height || rect.top) return rect
  // An empty text node has no box: measure the element that holds the caret instead.
  const element = range.startContainer instanceof HTMLElement ? range.startContainer : range.startContainer.parentElement
  return element?.getBoundingClientRect() ?? null
}

type Node = { type: string; name?: string | null; data?: { _mdxExplicitJsx?: boolean }; children?: Node[] }

const names = new Set(['table', 'th', 'td', 'a', 'code'])

/**
 * MDX swaps the elements written in Markdown for the ones in `docs.components`, but leaves those written as tags
 * (`<table>`) alone. This makes both the same, so every table and link of the docs looks alike.
 */
export function rehypeDocsElements() {
  const visit = (node: Node) => {
    if (node.type.startsWith('mdxJsx') && node.name && names.has(node.name)) delete node.data?._mdxExplicitJsx
    node.children?.forEach(visit)
  }
  return visit
}

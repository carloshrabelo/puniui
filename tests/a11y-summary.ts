/** Groups the violations written by tests/a11y.spec.ts by rule, then by component, as a Markdown table. */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = join(import.meta.dirname, '..', 'test-results', 'a11y')
type Report = { story: string; name: string; mode: string; violations: { id: string; impact: string; help: string; targets: string[] }[] }
const reports: Report[] = existsSync(dir) ? readdirSync(dir).map((file) => JSON.parse(readFileSync(join(dir, file), 'utf8'))) : []

const rules = new Map<string, { impact: string; help: string; components: Map<string, Set<string>>; nodes: number }>()
for (const report of reports) {
  for (const violation of report.violations) {
    const rule = rules.get(violation.id) ?? { impact: violation.impact, help: violation.help, components: new Map(), nodes: 0 }
    const component = report.story.split('/').at(-1)!
    rule.components.set(component, (rule.components.get(component) ?? new Set()).add(report.mode))
    rule.nodes += violation.targets.length
    rules.set(violation.id, rule)
  }
}

console.log(`| Rule | Impact | Elements | Components (modes) |\n| --- | --- | --- | --- |`)
for (const [id, rule] of [...rules].sort((a, b) => b[1].nodes - a[1].nodes)) {
  const components = [...rule.components].map(([name, modes]) => `${name} (${[...modes].join(', ')})`).join(', ')
  console.log(`| ${id} | ${rule.impact} | ${rule.nodes} | ${components} |`)
}
if (rules.size === 0) console.log('| none | | | |')

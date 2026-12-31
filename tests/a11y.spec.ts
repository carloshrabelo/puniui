/**
 * Runs axe on every story of the built Storybook, in light and dark mode, and fails on serious or critical
 * violations. Each failing story also writes its violations to test-results/a11y/, which `node tests/a11y-summary.ts`
 * groups by rule and component.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

type Entry = { id: string; title: string; name: string; type: string }
const index: { entries: Record<string, Entry> } = JSON.parse(
  readFileSync(join(import.meta.dirname, '..', 'storybook-static', 'index.json'), 'utf8'),
)
const stories = Object.values(index.entries).filter((entry) => entry.type === 'story')
const outDir = join(import.meta.dirname, '..', 'test-results', 'a11y')

for (const mode of ['light', 'dark'] as const) {
  test.describe(mode, () => {
    for (const story of stories) {
      test(`${story.title} › ${story.name}`, async ({ page }) => {
        // a11y.manual: the addon's own axe stays off, so each story is checked once.
        await page.goto(`/iframe.html?id=${story.id}&viewMode=story&globals=theme:${mode};a11y.manual:!true`)
        await page.locator('#storybook-root > *').first().waitFor()
        // Let entry animations and fonts settle, so contrast is measured on the final colours.
        await page.evaluate(() => document.fonts.ready)
        await page.waitForTimeout(400)

        const results = await new AxeBuilder({ page }).include('#storybook-root').analyze()
        const serious = results.violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
        if (serious.length > 0) {
          mkdirSync(outDir, { recursive: true })
          const report = serious.map(({ id, impact, help, nodes }) => ({
            id,
            impact,
            help,
            // For contrast, the colours and ratio axe measured, so the report says what to change.
            targets: nodes.map((node) => {
              const data = node.any[0]?.data as
                | { fgColor?: string; bgColor?: string; contrastRatio?: number; expectedContrastRatio?: string }
                | undefined
              const contrast = data?.contrastRatio
                ? ` (${data.fgColor} on ${data.bgColor}: ${data.contrastRatio}:1, needs ${data.expectedContrastRatio})`
                : ''
              return node.target.join(' ') + contrast
            }),
          }))
          writeFileSync(
            join(outDir, `${story.id}--${mode}.json`),
            JSON.stringify({ story: story.title, name: story.name, mode, violations: report }, null, 2),
          )
        }
        expect(serious.map(({ id, nodes }) => `${id} (${nodes.length})`)).toEqual([])
      })
    }
  })
}

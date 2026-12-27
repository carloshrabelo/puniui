// Runs before each commit (.husky/pre-commit), only on the staged files:
// - formats them with oxfmt and adds the result back to the commit;
// - lints the staged TypeScript files with oxlint (type-aware);
// - type-checks the whole project when TypeScript changes (tsc -b does not take a file list);
// - checks page statuses when a documentation page or the status definitions change.
export default {
  '*': 'oxfmt --no-error-on-unmatched-pattern',
  '*.{ts,tsx}': ['oxlint --type-aware', () => 'tsc -b'],
  'src/docs/**/*.{mdx,ts}': () => 'node scripts/check-pages.ts',
}

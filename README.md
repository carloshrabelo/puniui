# PuniUI

A soft, rounded theme and set of custom components for [shadcn/ui](https://ui.shadcn.com).

**Stage 1 (current):** the documentation skeleton only. The Storybook navigation mirrors the
structure of the MUI documentation, and every page is an empty placeholder with a status tag.
No components are implemented yet.

## Getting started

```sh
pnpm install
pnpm storybook        # http://localhost:6006
```

| Script                 | What it does                                            |
| ---------------------- | ------------------------------------------------------- |
| `pnpm storybook`       | Start Storybook in development mode.                    |
| `pnpm build-storybook` | Build the static Storybook into `storybook-static/`.    |
| `pnpm typecheck`       | Type-check the project.                                 |
| `pnpm check:pages`     | Check that every page has one valid, consistent status. |
| `pnpm check`           | Run `typecheck` and `check:pages`.                      |

## Commit messages

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org) (for example
`feat: add button page` or `docs: fill in installation guide`). A Husky `commit-msg` hook runs
commitlint and rejects messages that don't match. The hook is installed by `pnpm install`.

## Page statuses

Every page shows a status tag in its header and next to its name in the sidebar:

| Tag         | Meaning                                             |
| ----------- | --------------------------------------------------- |
| To Do       | Placeholder; the content still needs to be written. |
| In Progress | The content is being worked on.                     |
| Beta        | Usable, but not 100% complete.                      |
| Done        | The planned content is ready.                       |

To change a page's status, update **both** places in its `.mdx` file (`pnpm check:pages` fails if
they disagree). Valid values are `todo`, `in-progress`, `beta` and `done`:

```mdx
<Meta title="Components/Inputs/Button" tags={['in-progress']} />

<PageHeader title="Button" status="in-progress" />
```

## Structure

```
.storybook/
  main.ts          Storybook config (sidebar order via storySorts)
  navigation.ts    Sidebar order, mirroring the MUI docs navigation
  manager.ts       Sidebar status tags and theme
src/docs/
  status.ts        Status definitions and tag styles
  StatusTag.tsx    Status tag component
  PageHeader.tsx   Page title + status tag
  <section>/...    One .mdx file per page
scripts/
  check-pages.ts   Status consistency check
.husky/
  commit-msg       Runs commitlint on each commit message
commitlint.config.js
```

To add a page, create an `.mdx` file under the matching section folder and add its name to
`.storybook/navigation.ts`. A `/` in a page name splits the sidebar hierarchy, so names like
`shadcn/ui` use the look-alike `∕` (U+2215) in the `Meta` title.

## Stack

React 19.3, Storybook 11.0, Vite 8.4, TypeScript 7.1, pnpm 11, Node 22.

<p align="center"><img src="public/logo.svg" alt="" width="96" height="96" /></p>

# PuniUI

A soft, rounded theme and set of custom components for [shadcn/ui](https://ui.shadcn.com).

The Storybook documentation started from the structure of the MUI documentation. Every page shows a status tag; pages
without content yet are **To Do**.

## Theme

`src/styles/theme.css` is the PuniUI theme: a soft, playful, rounded look with chunky borders, 3D buttons, Fredoka
headings and Nunito text, in light and dark. It uses the shadcn/ui token names (`--primary`, `--muted`, `--border`…),
so stock shadcn/ui components pick it up too, and adds a few of its own (`--primary-shadow`, `--primary-ink`,
`--neutral`). Dark mode follows shadcn/ui: the `dark` class on `<html>`.

```css
@import 'tailwindcss';
@import './theme.css';
```

The theme expects the Nunito and Fredoka variable fonts (for example `@fontsource-variable/nunito` and
`@fontsource-variable/fredoka`).

## Components

More than 100 components, reimplemented from the [lisbondance.com](https://lisbondance.com) app or built in its style for the rest of the MUI and Ant Design components, in shadcn/ui style (`cn`, `cva`, a `className` that overrides the defaults). They live in `src/components/ui/`, one file per family, with the hooks in `src/hooks/`.

- **Docs:** https://carloshrabelo.dev/puniui/ (one page per component, with demos, accessibility notes and the API).
- **Every MUI component and its PuniUI counterpart:** the _Getting started/Supported components_ page.
- **For AI tools:** [llms.txt](https://carloshrabelo.dev/puniui/llms.txt) lists every page, and `skills/puniui/` is a Claude Code skill (see _Getting started/AI assistants_).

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

To see only the pages that already have content, hide the To Do pages from the sidebar:

```sh
HIDE_TODO=true pnpm storybook
```

All sidebar groups start expanded. Collapse them with ⌘⇧↑ (Ctrl+Shift+↑ on Windows and Linux) and expand them again
with ⌘⇧↓.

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

To change a page's status, update **both** places (`pnpm check:pages` fails if they disagree). Valid values are
`todo`, `in-progress`, `beta` and `done`. On a page without stories, both are in its `.mdx` file:

```mdx
<Meta title="Components/Inputs/Buttons/Button" tags={['in-progress']} />

<PageHeader title="Button" status="in-progress" />
```

On a page with stories (`<Meta of={...} />`), the sidebar status is in the `tags` of the stories file's meta, and the
header status stays in the `.mdx`.

A component added recently also gets a "New" tag next to its status: add `'new'` to the same `tags`, and `isNew` to the
`<PageHeader>`. Take both off after a release or two.

## Writing a component page

Every page under `src/docs/components/` follows the same order, so readers find the same things in the same place:

1. `<PageHeader>` with the title, status and a one-line description.
2. An intro paragraph: what the component is for, and when to use something else.
3. The main demo (`<Canvas>`).
4. Sections for the variants and features, each with a demo or a `<Source>` sample.
5. `## Accessibility`: roles, names (and the props that set them, for translation), keyboard (a `### Keyboard` table
   when there is more than Tab and Enter), focus, and reduced motion. Describe what the code does, not what it should do.
6. `## API`: `<ArgTypes of={...} />`, or a props table for a page without a component in its stories.

`pnpm check:pages` fails when a component page does not end with `## Accessibility` followed by `## API`.

## Structure

```
.github/workflows/ci.yml  Checks, tests and build on PRs; deploys Storybook to GitHub Pages from main
.storybook/
  main.ts          Storybook config
  navigation.ts    Sidebar order
  manager.ts       Sidebar status tags, icons, light/dark switch
  background-tool.ts  Toolbar button for the background of the examples
  tokens.ts        Reads the colours of theme.css for Storybook's own UI
  preview.tsx      Styles, fonts, dark mode, "On this page", previous/next and the edit link
src/styles/
  theme.css        The PuniUI theme (shadcn/ui tokens for Tailwind CSS v4)
src/components/ui/ Components, one file per family
  date/            DatePicker, DateRangePicker, PeriodField, DateTimeField, Calendar
  rich-text-editor/ The editor, its plugins and their tests
src/hooks/         Hooks (also used by the components)
src/lib/           cn() and the helpers some components use (dates, masks, search…)
src/docs/
  _shared/         Docs helpers: PageHeader, Source, mdx-components, StatusTag, status.ts, swatches, sample data
  <section>/...    One .mdx file per page, plus a .stories.tsx file with the same name for its demos
skills/puniui/     Claude Code skill
scripts/
  check-pages.ts   Status consistency check
  build-llms.ts    Writes llms.txt and llms-full.txt into the Storybook build
.husky/            Pre-commit (oxfmt, tsc, check-pages) and commit-msg (commitlint)
```

To add a page, create an `.mdx` file under the matching section folder and add its name to
`.storybook/navigation.ts`. A `/` in a page name splits the sidebar hierarchy, so names like
`shadcn/ui` use the look-alike `∕` (U+2215) in the `Meta` title.

## Stack

React 19.3, Storybook 11.0, Vite 8.4, Tailwind CSS 4.3, TypeScript 7.1, pnpm 11, Node 22. Components use
class-variance-authority, clsx and tailwind-merge; the docs use Phosphor icons.

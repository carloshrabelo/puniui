<p align="center"><img src="public/logo.svg" alt="" width="96" height="96" /></p>

# PuniUI

A soft, rounded theme and set of custom components for [shadcn/ui](https://ui.shadcn.com).

The Storybook documentation mirrors the structure of the MUI documentation. Every page shows a status tag; pages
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

Reimplemented from the `ai` project, or built in its style for the rest of the MUI and Ant Design components, in shadcn/ui style (`cn`, `cva`, a `className` that overrides the defaults):

| Component                                                           | File                                                              | Docs page                                |
| ------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------- |
| `Button`, `IconButton`                                              | `src/components/ui/button.tsx`                                    | Components/Inputs/Button                 |
| `Switch`                                                            | `src/components/ui/switch.tsx`                                    | Components/Inputs/Switch                 |
| `Segmented`                                                         | `src/components/ui/segmented.tsx`                                 | Components/Inputs/Toggle Button          |
| `ToggleGroup`                                                       | `src/components/ui/toggle-group.tsx`                              | Components/Inputs/Toggle Button          |
| `CalendarPicker`                                                    | `src/components/ui/calendar-picker.tsx`                           | Components/Inputs/Date Picker            |
| `DateField`, `RangeFields`, `DatePickerPopup`                       | `src/components/ui/date-field.tsx`                                | Components/Inputs/Date Picker            |
| `Chip`, `ToggleChip`                                                | `src/components/ui/chip.tsx`                                      | Components/Data display/Chip             |
| `Tag`, `TagGroup`, `formatPrice`                                    | `src/components/ui/tag.tsx`                                       | Components/Data display/Tag              |
| `Tooltip`                                                           | `src/components/ui/tooltip.tsx`                                   | Components/Data display/Tooltip          |
| `Highlight`                                                         | `src/components/ui/highlight.tsx`                                 | Components/Data display/Highlight        |
| `Skeleton`                                                          | `src/components/ui/skeleton.tsx`                                  | Components/Feedback/Skeleton             |
| `ProgressBar`                                                       | `src/components/ui/progress-bar.tsx`                              | Components/Feedback/Progress             |
| `Spinner`                                                           | `src/components/ui/spinner.tsx`                                   | Components/Feedback/Progress             |
| `AppBar`, `AppBarTitle`                                             | `src/components/ui/app-bar.tsx`                                   | Components/Surfaces/App Bar              |
| `BottomNavigation`                                                  | `src/components/ui/bottom-navigation.tsx`                         | Components/Navigation/Bottom Navigation  |
| `SpeedDial`                                                         | `src/components/ui/speed-dial.tsx`                                | Components/Navigation/Speed Dial         |
| `BottomSheet`                                                       | `src/components/ui/bottom-sheet.tsx`                              | Components/Navigation/Drawer             |
| `SideNav`                                                           | `src/components/ui/side-nav.tsx`                                  | Components/Navigation/Drawer             |
| `ButtonGroup`                                                       | `src/components/ui/button-group.tsx`                              | Components/Inputs/Button Group           |
| `Checkbox`                                                          | `src/components/ui/checkbox.tsx`                                  | Components/Inputs/Checkbox               |
| `Fab`, `FabBar`                                                     | `src/components/ui/fab.tsx`, `src/components/ui/fab-bar.tsx`      | Components/Inputs/Floating Action Button |
| `NumberField`                                                       | `src/components/ui/number-field.tsx`                              | Components/Inputs/Number Field           |
| `RadioGroup`, `Radio`                                               | `src/components/ui/radio-group.tsx`                               | Components/Inputs/Radio Group            |
| `Rating`                                                            | `src/components/ui/rating.tsx`                                    | Components/Inputs/Rating                 |
| `Select`, `MenuList`, `MenuItem`                                    | `src/components/ui/select.tsx`, `src/components/ui/menu-list.tsx` | Components/Inputs/Select                 |
| `Slider`                                                            | `src/components/ui/slider.tsx`                                    | Components/Inputs/Slider                 |
| `TextField`, `Field`                                                | `src/components/ui/text-field.tsx`, `src/components/ui/field.tsx` | Components/Inputs/Text Field             |
| `TransferList`                                                      | `src/components/ui/transfer-list.tsx`                             | Components/Inputs/Transfer List          |
| `Autocomplete`                                                      | `src/components/ui/autocomplete.tsx`                              | Components/Inputs/Autocomplete           |
| `Typography`                                                        | `src/components/ui/typography.tsx`                                | Components/Data display/Typography       |
| `Divider`                                                           | `src/components/ui/divider.tsx`                                   | Components/Data display/Divider          |
| `Avatar`, `AvatarGroup`                                             | `src/components/ui/avatar.tsx`                                    | Components/Data display/Avatar           |
| `Badge`                                                             | `src/components/ui/badge.tsx`                                     | Components/Data display/Badge            |
| `List`, `ListItem`, `ListItemButton`, `ListSubheader`               | `src/components/ui/list.tsx`                                      | Components/Data display/List             |
| `Table`, `TableCell`, `TableHeadCell`                               | `src/components/ui/table.tsx`                                     | Components/Data display/Table            |
| `Alert`                                                             | `src/components/ui/alert.tsx`                                     | Components/Feedback/Alert                |
| `Backdrop`                                                          | `src/components/ui/backdrop.tsx`                                  | Components/Feedback/Backdrop             |
| `Dialog`                                                            | `src/components/ui/dialog.tsx`                                    | Components/Feedback/Dialog               |
| `Snackbar`                                                          | `src/components/ui/snackbar.tsx`                                  | Components/Feedback/Snackbar             |
| `Paper`                                                             | `src/components/ui/paper.tsx`                                     | Components/Surfaces/Paper                |
| `Accordion`, `AccordionGroup`                                       | `src/components/ui/accordion.tsx`                                 | Components/Surfaces/Accordion            |
| `Link`                                                              | `src/components/ui/link.tsx`                                      | Components/Navigation/Link               |
| `Breadcrumbs`                                                       | `src/components/ui/breadcrumbs.tsx`                               | Components/Navigation/Breadcrumbs        |
| `Menu`, `MenuPopup`                                                 | `src/components/ui/menu.tsx`                                      | Components/Navigation/Menu               |
| `Menubar`                                                           | `src/components/ui/menubar.tsx`                                   | Components/Navigation/Menubar            |
| `Pagination`                                                        | `src/components/ui/pagination.tsx`                                | Components/Navigation/Pagination         |
| `Stepper`                                                           | `src/components/ui/stepper.tsx`                                   | Components/Navigation/Stepper            |
| `Tabs`                                                              | `src/components/ui/tabs.tsx`                                      | Components/Navigation/Tabs               |
| `Box`                                                               | `src/components/ui/box.tsx`                                       | Components/Layout/Box                    |
| `Container`                                                         | `src/components/ui/container.tsx`                                 | Components/Layout/Container              |
| `Stack`                                                             | `src/components/ui/stack.tsx`                                     | Components/Layout/Stack                  |
| `Grid`, `GridItem`                                                  | `src/components/ui/grid.tsx`                                      | Components/Layout/Grid                   |
| `ImageList`                                                         | `src/components/ui/image-list.tsx`                                | Components/Layout/Image List             |
| `Masonry`                                                           | `src/components/ui/masonry.tsx`                                   | Components/Lab/Masonry                   |
| `Timeline`                                                          | `src/components/ui/timeline.tsx`                                  | Components/Lab/Timeline                  |
| `ClickAwayListener`, `useClickAway`                                 | `src/components/ui/click-away-listener.tsx`                       | Components/Utils/Click-Away Listener     |
| `Modal`                                                             | `src/components/ui/modal.tsx`                                     | Components/Utils/Modal                   |
| `NoSsr`                                                             | `src/components/ui/no-ssr.tsx`                                    | Components/Utils/No SSR                  |
| `Popover`                                                           | `src/components/ui/popover.tsx`                                   | Components/Utils/Popover                 |
| `Popper`                                                            | `src/components/ui/popper.tsx`                                    | Components/Utils/Popper                  |
| `Portal`                                                            | `src/components/ui/portal.tsx`                                    | Components/Utils/Portal                  |
| `TextareaAutosize`                                                  | `src/components/ui/textarea-autosize.tsx`                         | Components/Utils/Textarea Autosize       |
| `AspectRatio`                                                       | `src/components/ui/aspect-ratio.tsx`                              | Components/Layout/Aspect Ratio           |
| `VisuallyHidden`                                                    | `src/components/ui/visually-hidden.tsx`                           | Components/Utils/Visually Hidden         |
| `StackedCards`                                                      | `src/components/ui/stacked-cards.tsx`                             | Components/Surfaces/Stacked Cards        |
| `PhoneField`, `PHONE_COUNTRIES`                                     | `src/components/ui/phone-field.tsx`                               | Components/Inputs/Phone Field            |
| `TextField` `mask` (`formatMasked`, `unmask`)                       | `src/lib/mask.ts`                                                 | Components/Inputs/Text Field             |
| `Fade`, `Grow`, `Slide`, `Collapse`                                 | `src/components/ui/transitions.tsx`                               | Components/Utils/Transitions             |
| `ToggleSwitch`                                                      | `src/components/ui/toggle-switch.tsx`                             | Components/Inputs/Toggle Button          |
| `Card` (`CardHeader`, `CardMedia`, `CardActions`, `CardActionArea`) | `src/components/ui/card.tsx`                                      | Components/Surfaces/Card                 |
| `Drawer`                                                            | `src/components/ui/drawer.tsx`                                    | Components/Navigation/Drawer             |
| `Form`, `FormField`, `useForm`                                      | `src/components/ui/form.tsx`                                      | Components/Inputs/Form                   |
| `TimeField`                                                         | `src/components/ui/time-field.tsx`                                | Components/Inputs/Time Picker            |
| `PeriodField`, `PeriodPicker`, `DateTimeField`                      | `src/components/ui/date-field.tsx`                                | Components/Inputs/Date Picker            |
| `ColorPicker`, `ColorPanel`                                         | `src/components/ui/color-picker.tsx`                              | Components/Inputs/Color Picker           |
| `Upload`                                                            | `src/components/ui/upload.tsx`                                    | Components/Inputs/Upload                 |
| `Tree`                                                              | `src/components/ui/tree.tsx`                                      | Components/Data display/Tree             |
| `TreeSelect`                                                        | `src/components/ui/tree-select.tsx`                               | Components/Inputs/Tree Select            |
| `Cascader`                                                          | `src/components/ui/cascader.tsx`                                  | Components/Inputs/Cascader               |
| `Mentions`                                                          | `src/components/ui/mentions.tsx`                                  | Components/Inputs/Mentions               |
| `ChipInput`                                                         | `src/components/ui/chip.tsx`                                      | Components/Data display/Chip             |
| `OtpField`                                                          | `src/components/ui/otp-field.tsx`                                 | Components/Inputs/OTP Field              |
| `ScrollTopFab`, `FabGroup`                                          | `src/components/ui/fab.tsx`                                       | Components/Inputs/Floating Action Button |
| `Image`, `ImagePreviewGroup`                                        | `src/components/ui/image.tsx`                                     | Components/Data display/Image            |
| `Carousel`                                                          | `src/components/ui/carousel.tsx`                                  | Components/Data display/Carousel         |
| `Descriptions`                                                      | `src/components/ui/descriptions.tsx`                              | Components/Data display/Descriptions     |
| `Empty`                                                             | `src/components/ui/empty.tsx`                                     | Components/Data display/Empty            |
| `Statistic`, `Countdown`                                            | `src/components/ui/statistic.tsx`                                 | Components/Data display/Statistic        |
| `QrCode`                                                            | `src/components/ui/qr-code.tsx`                                   | Components/Data display/QR Code          |
| `Toaster`, `toast`, `notify`                                        | `src/components/ui/toaster.tsx`                                   | Components/Feedback/Notification         |
| `Popconfirm`                                                        | `src/components/ui/popconfirm.tsx`                                | Components/Feedback/Popconfirm           |
| `Result`                                                            | `src/components/ui/result.tsx`                                    | Components/Feedback/Result               |
| `Watermark`                                                         | `src/components/ui/watermark.tsx`                                 | Components/Feedback/Watermark            |
| `ProgressCircle`                                                    | `src/components/ui/progress-bar.tsx`                              | Components/Feedback/Progress             |
| `Tour`                                                              | `src/components/ui/tour.tsx`                                      | Components/Feedback/Tour                 |
| `Layout`, `Header`, `Sider`, `Content`, `Footer`                    | `src/components/ui/layout.tsx`                                    | Components/Layout/Layout                 |
| `Splitter`                                                          | `src/components/ui/splitter.tsx`                                  | Components/Layout/Splitter               |
| `Compact`                                                           | `src/components/ui/compact.tsx`                                   | Components/Layout/Stack                  |
| `Anchor`                                                            | `src/components/ui/anchor.tsx`                                    | Components/Navigation/Anchor             |
| `SplitButton`                                                       | `src/components/ui/split-button.tsx`                              | Components/Navigation/Menu               |
| `Affix`                                                             | `src/components/ui/affix.tsx`                                     | Components/Utils/Affix                   |
| `BorderBeam`                                                        | `src/components/ui/border-beam.tsx`                               | Components/Utils/Border Beam             |

Use the Theme button in the Storybook toolbar to see the components in dark mode.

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
<Meta title="Components/Inputs/Button" tags={['in-progress']} />

<PageHeader title="Button" status="in-progress" />
```

On a page with stories (`<Meta of={...} />`), the sidebar status is in the `tags` of the stories file's meta, and the
header status stays in the `.mdx`.

## Structure

```
.github/workflows/ci.yml  Checks, tests and build on PRs; deploys Storybook to GitHub Pages from main
.storybook/
  main.ts          Storybook config
  navigation.ts    Sidebar order
  manager.ts       Sidebar status tags, icons, light/dark switch
  preview.tsx      Styles, fonts, dark mode, "On this page" and the edit link
src/styles/
  theme.css        The PuniUI theme (shadcn/ui tokens for Tailwind CSS v4)
src/components/ui/ Components, one file per family
  date/            DatePicker, DateField, PeriodField, DateTimeField, Calendar
  rich-text-editor/ The editor, its plugins and their tests
src/hooks/         Hooks (also used by the components)
src/lib/           cn() and the helpers some components use (dates, masks, search…)
src/docs/
  _shared/         Docs helpers: PageHeader, StatusTag, status.ts, swatches, sample data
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

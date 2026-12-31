---
name: puniui
description: PuniUI, a soft 3D theme and React components for shadcn/ui and Tailwind CSS 4. Use when building or changing UI in a project that uses PuniUI (a theme.css with --primary-shadow, or 3D buttons in components/ui/), when adding a PuniUI component, or when installing PuniUI.
---

# PuniUI

The docs index is https://carloshrabelo.dev/puniui/llms.txt: one line per page, with its components and a link to the page's MDX source. A page's demos live in the `.stories.tsx` file with the same name next to it; they are working code and the best example to copy. https://carloshrabelo.dev/puniui/llms-full.txt holds every page with its demo code in one large file (about 800 KB), for when the index is not enough.

PuniUI is not on npm. Like shadcn/ui, its files are copied into the project, from `https://raw.githubusercontent.com/carloshrabelo/puniui/main/src/`.

## Adding a component

When the project has its own way to copy PuniUI, such as a `sync:puniui` script or a `PUNIUI.md` next to the copied files, use that instead of the steps below, and leave the copied files unedited.

1. Find the component in llms.txt: by its name, or through the Supported components page when you know the MUI name. Read its page and its stories.
2. Look for `components/ui/<file>.tsx` in the project. When it is missing, copy it from `src/components/ui/`, then copy every file it imports by relative path (sibling components, `../../lib/…`, `../../hooks/…`), and the files those import, until none is missing.
3. Done when the project's type check passes.

## Installing

Follow the Installation page from llms.txt step by step: the dependencies, the copied folders, the theme imported after Tailwind, and the two fonts. In a project set up with `shadcn init`, delete the generated `:root` and `.dark` token blocks, or import PuniUI's theme after them.

## Writing UI with PuniUI

- **Theme tokens for every colour:** `bg-primary`, `text-foreground`, `text-muted-foreground`, `bg-card`, `border-border`, and the status colours `success`, `warning`, `info` and `destructive`. Each colour also has `-foreground` (text on it), `-ink` (the colour as text on the page background, with readable contrast in both modes) and `-shadow` (the base of 3D controls). Tokens keep dark mode working: the `dark` class on `<html>` switches them all.
- **Props follow MUI:** `variant` picks the shape, `color` the theme colour, `size` is `small`, `medium` or `large`. Read the component's page for its exact props.
- **Tailwind classes written out in full** (`bg-success`, never assembled from strings), because Tailwind only generates the classes it finds as text.
- **Screen-reader texts are props** with English defaults (for example `closeLabel`, `nextLabel`). In an app in another language, pass them translated.
- **Mobile first:** base classes are the phone layout and `sm:`, `md:` and `lg:` add the wider ones. Touch targets are at least 40px, popups fit the screen (bottom sheets under 576px), and every action reachable on hover is also reachable by tap and keyboard.
- **React 19:** components take `ref` as a plain prop.

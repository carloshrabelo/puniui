// Code samples for the Integrations pages. They live here because the MDX formatter strips the indentation of
// template literals.

export const nextLayout = `// app/layout.tsx
import '@fontsource-variable/nunito'
import '@fontsource-variable/fredoka'
import './globals.css'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}`

export const nextNav = `'use client'
import NextLink from 'next/link'
import { usePathname } from 'next/navigation'
import { BottomNavigation } from '@/components/ui/bottom-navigation'

export function MainNav() {
  const pathname = usePathname()
  return (
    <BottomNavigation
      label="Main"
      items={items.map((item) => ({ ...item, active: item.href === pathname }))}
      renderLink={(props) => <NextLink {...props} />}
    />
  )
}`

export const reactRouter = `import { Link as RouterLink, useLocation } from 'react-router'
import type { RenderNavLink } from '@/components/ui/nav-link'

const renderLink: RenderNavLink = ({ href, ...props }) => <RouterLink to={href} {...props} />

function MainNav() {
  const { pathname } = useLocation()
  return (
    <BottomNavigation
      label="Main"
      renderLink={renderLink}
      items={items.map((item) => ({ ...item, active: item.href === pathname }))}
    />
  )
}`

export const nextLink = `import NextLink from 'next/link'

<Breadcrumbs items={items} renderLink={(props) => <NextLink {...props} />} />
<Link href="/venues" render={(props) => <NextLink {...props} />}>Venues</Link>`

export const paginationLinks = `<Pagination
  count={10}
  page={page}
  getHref={(page) => \`?page=\${page}\`}
  renderLink={({ href, ...props }) => <RouterLink to={href} {...props} />}
/>`

export const cnHelper = `import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}`

export const viteConfig = `// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [react(), tailwindcss()] })`

export const fullClasses = `// Not generated: Tailwind never sees "bg-success" or "bg-warning".
<div className={\`bg-\${status}\`} />

// Generated: each class is written in full.
const background = { success: 'bg-success', warning: 'bg-warning' }
<div className={background[status]} />`

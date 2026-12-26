import type { Meta, StoryObj } from '@storybook/react-vite'
import { type AnchorHTMLAttributes, useState } from 'react'
import { BottomNavigation } from '../../components/ui/bottom-navigation'
import { Breadcrumbs } from '../../components/ui/breadcrumbs'
import type { RenderNavLink } from '../../components/ui/nav-link'
import { navItems } from '../components/navigation/nav-items'

const meta = {
  title: 'Integrations/Routing libraries',
  tags: ['beta'],
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** A stand-in for a router: clicks change the in-memory location instead of loading a page. */
function useFakeRouter(initial: string) {
  const [path, setPath] = useState(initial)
  const RouterLink = ({ to, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a
      {...props}
      href={to}
      onClick={(event) => {
        event.preventDefault()
        setPath(to)
      }}
    />
  )
  return { path, RouterLink }
}

export const RenderLink: Story = {
  name: 'renderLink',
  render: () => {
    const { path, RouterLink } = useFakeRouter('#agenda')
    const renderLink: RenderNavLink = ({ href, ...props }) => <RouterLink to={href} {...props} />
    const current = navItems.find((item) => item.href === path) ?? navItems[0]
    return (
      <div className="flex max-w-md flex-col gap-4">
        <Breadcrumbs renderLink={renderLink} items={[{ label: 'Home', href: '#agenda' }, { label: current.label }]} />
        <p className="m-0 text-sm text-muted-foreground">
          Router location: <code>{path}</code>
        </p>
        <BottomNavigation
          fixed={false}
          label="Main"
          renderLink={renderLink}
          items={navItems.map((item) => ({ ...item, active: item.href === path }))}
        />
      </div>
    )
  },
}

import { FlaskIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { BottomNavigation } from '../../../components/ui/bottom-navigation'
import { duotone, navItems } from '../../_shared/nav-items'

const meta = {
  title: 'Components/Navigation/Bottom Navigation',
  component: BottomNavigation,
  tags: ['beta'],
  args: { label: 'Main', items: navItems, fixed: false },
} satisfies Meta<typeof BottomNavigation>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: function Render(args) {
    const [current, setCurrent] = useState('#agenda')
    return (
      <div className="max-w-md">
        <BottomNavigation
          {...args}
          items={args.items.map((item) => ({ ...item, active: item.href === current }))}
          renderLink={({ href, ...props }) => (
            <a
              href={href}
              {...props}
              onClick={(event) => {
                event.preventDefault()
                setCurrent(href)
              }}
            />
          )}
        />
      </div>
    )
  },
}

export const CustomItem: Story = {
  render: (args) => (
    <div className="max-w-md">
      <BottomNavigation
        {...args}
        items={[
          { ...navItems[0], active: true },
          navItems[2],
          navItems[3],
          { href: '#lab', label: 'Lab', icon: duotone(FlaskIcon), className: 'text-amber-800 dark:text-amber-300' },
        ]}
      />
    </div>
  ),
}

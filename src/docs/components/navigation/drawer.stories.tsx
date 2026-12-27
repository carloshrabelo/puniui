import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { BottomSheet } from '../../../components/ui/bottom-sheet'
import { Button } from '../../../components/ui/button'
import { ToggleChip } from '../../../components/ui/chip'
import { Drawer, type DrawerPlacement } from '../../../components/ui/drawer'
import { SideNav } from '../../../components/ui/side-nav'
import { navItems } from '../../_shared/nav-items'

const meta = {
  title: 'Components/Navigation/Drawer',
  component: BottomSheet,
  subcomponents: { Drawer, SideNav },
  tags: ['beta'],
  args: { label: 'Filters', onClose: () => {}, children: null },
} satisfies Meta<typeof BottomSheet>

export default meta
type Story = StoryObj<typeof meta>

function Example() {
  const [open, setOpen] = useState(false)
  const [pressed, setPressed] = useState(true)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open filters</Button>
      {open && (
        <BottomSheet
          label="Filters"
          onClose={() => setOpen(false)}
          footer={(close) => (
            <Button className="w-full" onClick={close}>
              Show events
            </Button>
          )}
        >
          <h2 className="mt-2 mb-3 text-xl font-semibold">Filters</h2>
          <div className="flex flex-wrap gap-2">
            <ToggleChip pressed={pressed} colorClassName="bg-red-700 text-white" onClick={() => setPressed(!pressed)}>
              Salsa
            </ToggleChip>
          </div>
        </BottomSheet>
      )}
    </>
  )
}

export const BottomSheet_: Story = { name: 'Bottom sheet', render: () => <Example /> }

export const SideNavigation: Story = {
  name: 'Side navigation',
  render: function Render() {
    const [current, setCurrent] = useState('#agenda')
    return (
      <div className="w-72 max-w-full rounded-2xl bg-muted p-4">
        <SideNav
          label="Main"
          items={navItems.filter((item) => item.href !== '#map').map((item) => ({ ...item, active: item.href === current }))}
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

function DrawerExample({ placement = 'right' as DrawerPlacement, label = 'Open details' }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Salsa night"
        placement={placement}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Close
            </Button>
            <Button onClick={() => setOpen(false)}>I am going</Button>
          </>
        }
      >
        <p className="mt-0">Friday, 21:00 to 2:00 at the Miradouro. A beginner class at 21:00, then social dancing.</p>
        <p className="mb-0 text-muted-foreground">Free entry. Comfortable shoes with a smooth sole.</p>
      </Drawer>
    </>
  )
}

export const SideDrawer: Story = { name: 'Drawer', render: () => <DrawerExample /> }

export const Placements: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {(['left', 'right', 'top', 'bottom'] as const).map((placement) => (
        <DrawerExample key={placement} placement={placement} label={placement} />
      ))}
    </div>
  ),
}

export const Nested: Story = {
  render: function Render() {
    const [outer, setOuter] = useState(false)
    const [inner, setInner] = useState(false)
    return (
      <>
        <Button variant="secondary" onClick={() => setOuter(true)}>
          Edit the event
        </Button>
        <Drawer open={outer} onClose={() => setOuter(false)} title="Edit the event" size="medium">
          <p className="mt-0">Change the details, or pick another venue.</p>
          <Button variant="secondary" onClick={() => setInner(true)}>
            Choose a venue
          </Button>
          <Drawer open={inner} onClose={() => setInner(false)} title="Venues">
            <ul className="m-0 pl-5">
              <li>Miradouro</li>
              <li>Rigueira Bar</li>
              <li>Casa Independente</li>
            </ul>
          </Drawer>
        </Drawer>
      </>
    )
  },
}

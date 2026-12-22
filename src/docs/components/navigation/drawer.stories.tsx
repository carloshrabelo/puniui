import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { BottomSheet } from '../../../components/ui/bottom-sheet'
import { Button } from '../../../components/ui/button'
import { ToggleChip } from '../../../components/ui/chip'

const meta = {
  title: 'Components/Navigation/Drawer',
  component: BottomSheet,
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
            <ToggleChip pressed={pressed} colors="bg-red-700 text-white" onClick={() => setPressed(!pressed)}>
              Salsa
            </ToggleChip>
          </div>
        </BottomSheet>
      )}
    </>
  )
}

export const BottomSheet_: Story = { name: 'Bottom sheet', render: () => <Example /> }

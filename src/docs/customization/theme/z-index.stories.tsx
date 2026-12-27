import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Dialog } from '../../../components/ui/dialog'
import { Popover } from '../../../components/ui/popover'
import { Select } from '../../../components/ui/select'
import { Snackbar } from '../../../components/ui/snackbar'

const layers = [
  { z: 'Top layer', name: 'Modal, Dialog, Drawer, Bottom Sheet, Snackbar, Toaster' },
  { z: 'z-50', name: 'Popper, Popover, Tour' },
  { z: 'z-40', name: 'Backdrop' },
  { z: 'z-30', name: 'Lists that open from a field: Select, Menu, Autocomplete, pickers' },
  { z: 'z-20', name: 'Tooltip' },
  { z: 'z-10', name: 'Bars and raised parts: App Bar, sticky Table header, Badge' },
] as const

/** The layers as a stack seen from above: each one overlaps the one under it, highest first. */
function Layers() {
  return (
    <ol className="isolate m-0 flex max-w-xl list-none flex-col p-0" aria-label="Layers, highest first">
      {layers.map((layer, index) => (
        <li
          key={layer.z}
          className={`relative -mt-2 flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-3 rounded-2xl border-2 border-b-4 px-4 pt-4 pb-3 shadow-sm first:mt-0 ${
            index === 0 ? 'border-primary-shadow bg-primary text-primary-foreground' : 'border-border bg-card text-card-foreground'
          }`}
          style={{ zIndex: layers.length - index, marginInline: `${index * 0.5}rem` }}
        >
          <code className="shrink-0 text-xs font-bold sm:w-20">{layer.z}</code>
          <span className="min-w-0 text-sm">{layer.name}</span>
        </li>
      ))}
    </ol>
  )
}

const cities = [
  { value: 'lisbon', label: 'Lisbon' },
  { value: 'porto', label: 'Porto' },
  { value: 'faro', label: 'Faro' },
]

/** Floating layers opened from inside a modal: they must show above it. */
function InsideADialog() {
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [city, setCity] = useState<string>('lisbon')
  const [saved, setSaved] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Edit event"
        actions={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setSaved(true)}>Save</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Select label="City" options={cities} value={city} onChange={(value) => setCity(value)} />
          <Button variant="secondary" onClick={(event) => setAnchor(anchor ? null : event.currentTarget)}>
            More options
          </Button>
          <Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)} label="More options">
            <p className="p-3 text-sm">This popover opened from inside the dialog.</p>
          </Popover>
        </div>
      </Dialog>
      <Snackbar open={saved} onClose={() => setSaved(false)} message="Event saved" />
    </>
  )
}

const meta = {
  title: 'Customization/Theme/z-index',
  tags: ['beta'],
  parameters: { controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const LayerOrder: Story = { render: () => <Layers /> }

export const FloatingInsideADialog: Story = { render: () => <InsideADialog /> }

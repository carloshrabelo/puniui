import { CaretRightIcon, ClockIcon, MapPinIcon, MusicNotesIcon, UsersIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Avatar } from '../../../components/ui/avatar'
import { Divider } from '../../../components/ui/divider'
import { List, ListItem, ListItemButton, ListSubheader } from '../../../components/ui/list'
import { Switch } from '../../../components/ui/switch'

const duo = 'size-6'

const meta = {
  title: 'Components/Data display/List',
  component: List,
  subcomponents: { ListItem, ListItemButton, ListSubheader },
  tags: ['beta'],
  args: { dense: false, framed: true },
  render: (args) => (
    <List {...args} aria-label="Event details" className="max-w-sm">
      <ListItem start={<ClockIcon weight="duotone" className={duo} />} primary="Sat, 9 Jan · 22:00" secondary="Until 3:00" />
      <ListItem start={<MapPinIcon weight="duotone" className={duo} />} primary="Rigueira Bar" secondary="Rua da Rosa 12, Lisbon" />
      <ListItem start={<MusicNotesIcon weight="duotone" className={duo} />} primary="Bachata and Kizomba" />
      <ListItem start={<UsersIcon weight="duotone" className={duo} />} primary="Going" end="23" />
    </List>
  ),
} satisfies Meta<typeof List>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Dense: Story = { args: { dense: true } }

const people = ['Ana Lima', 'Bruno Costa', 'Carla Dias']

export const Selectable: Story = {
  name: 'Clickable items',
  render: function Render() {
    const [current, setCurrent] = useState('Bruno Costa')
    return (
      <List framed subheader="Teachers" className="max-w-sm">
        {people.map((name) => (
          <ListItemButton
            key={name}
            start={<Avatar name={name} />}
            primary={name}
            secondary="Salsa and Bachata"
            end={<CaretRightIcon weight="bold" className="size-4" />}
            selected={current === name}
            onClick={() => setCurrent(name)}
          />
        ))}
      </List>
    )
  },
}

export const Settings: Story = {
  name: 'With controls and dividers',
  render: function Render() {
    const [on, setOn] = useState({ near: true, free: false })
    return (
      <List framed subheader="Agenda" className="max-w-sm">
        <ListItem
          primary={<span id="near-label">Only near me</span>}
          secondary="Within 5 km"
          end={<Switch labelledBy="near-label" checked={on.near} onChange={(near) => setOn({ ...on, near })} />}
        />
        <li aria-hidden="true">
          <Divider variant="middle" decorative />
        </li>
        <ListItem
          primary={<span id="free-label">Only free events</span>}
          end={<Switch labelledBy="free-label" checked={on.free} onChange={(free) => setOn({ ...on, free })} />}
        />
      </List>
    )
  },
}

import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { TransferList } from '../../../../components/ui/transfer-list'

const styles = ['Salsa', 'Bachata', 'Kizomba', 'Zouk', 'Forró', 'Tango', 'Swing', 'West Coast Swing', 'Samba de Gafieira'].map((label) => ({
  value: label.toLowerCase().replaceAll(' ', '-'),
  label,
}))

const meta = {
  title: 'Components/Inputs/Selection/Transfer List',
  component: TransferList,
  tags: ['beta'],
  args: { items: styles, chosen: ['salsa', 'bachata'], onChange: () => {}, leftTitle: 'Styles', rightTitle: 'In the newsletter' },
  render: function Render(args) {
    const [chosen, setChosen] = useState<string[]>(['salsa', 'bachata'])
    return <TransferList {...args} chosen={chosen} onChange={setChosen} />
  },
} satisfies Meta<typeof TransferList>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

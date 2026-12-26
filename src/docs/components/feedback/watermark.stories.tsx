import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../../../components/ui/card'
import { Watermark } from '../../../components/ui/watermark'

const Sheet = () => (
  <Card className="flex flex-col gap-2">
    <h3 className="m-0 text-lg font-semibold">Guest list · Salsa night</h3>
    <p className="m-0 text-sm text-muted-foreground">48 people going. Do not share outside the organising team.</p>
    <ul className="m-0 grid grid-cols-2 gap-1 p-0 pl-5 text-sm">
      {['Ana Lima', 'Bruno Costa', 'Carla Dias', 'Diogo Reis', 'Eva Martins', 'Filipe Sousa'].map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  </Card>
)

const meta = {
  title: 'Components/Feedback/Watermark',
  component: Watermark,
  tags: ['beta'],
  args: { content: 'Confidential', rotate: -22, gap: [100, 100], fontSize: 16 },
  argTypes: { children: { control: false }, gap: { control: 'object' } },
} satisfies Meta<typeof Watermark>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: (args) => (
    <Watermark {...args} className="max-w-lg rounded-2xl">
      <Sheet />
    </Watermark>
  ),
}

export const MultipleLines: Story = {
  name: 'Multiple lines',
  render: () => (
    <Watermark content={['Ana Lima', '26 Dec 2026']} rotate={-30} gap={[60, 60]} fontSize={14} className="max-w-lg rounded-2xl">
      <Sheet />
    </Watermark>
  ),
}

const logo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 64"><circle cx="32" cy="32" r="22" fill="#6d3fd9"/><text x="62" y="40" font-family="sans-serif" font-weight="700" font-size="20" fill="#6d3fd9">Puni</text></svg>',
)}`

export const Picture: Story = {
  render: () => (
    <Watermark image={logo} imageWidth={120} imageHeight={64} gap={[60, 60]} className="max-w-lg rounded-2xl">
      <Sheet />
    </Watermark>
  ),
}

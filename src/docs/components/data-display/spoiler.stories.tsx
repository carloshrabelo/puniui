import type { Meta, StoryObj } from '@storybook/react-vite'
import { CopyButton } from '../../../components/ui/copy-button'
import { Spoiler } from '../../../components/ui/spoiler'

const meta = {
  title: 'Components/Data display/Spoiler',
  component: Spoiler,
  tags: ['beta', 'new'],
  args: {
    maxHeight: 96,
    children: (
      <>
        <p className="m-0">
          Three rooms, three rhythms: salsa in the main hall, bachata upstairs and kizomba in the lounge. Doors open at nine, with a
          beginner class for each rhythm in the first hour. No partner needed, we rotate.
        </p>
        <p className="mt-3 mb-0">
          The live band starts at eleven. Wear comfortable shoes with a smooth sole, and bring a second shirt: it gets warm. The cloakroom
          is free, and the bar takes cards. See the <a href="#map">map</a> for parking.
        </p>
      </>
    ),
  },
  argTypes: { children: { control: false } },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof Spoiler>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Short: Story = { name: 'Short content', args: { children: <p className="m-0">Doors open at nine.</p> } }

const invitation = `Hi everyone! Our salsa night is back this Friday at Miradouro.

Doors open at nine, with a beginner class in the first hour. No partner needed, we rotate.

The live band starts at eleven. Wear comfortable shoes with a smooth sole, and bring a second shirt: it gets warm.

Entry is €8 with a drink, or €5 for members. See you on the dance floor!`

export const WithCopy: Story = {
  name: 'With a copy button',
  render: (args) => (
    <div className="rounded-2xl border-2 border-b-4 border-border bg-card p-4">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="font-bold">Invitation</span>
        <CopyButton size="small" text={invitation} label="Copy invitation" />
      </div>
      <Spoiler {...args}>
        <p className="m-0 whitespace-pre-line">{invitation}</p>
      </Spoiler>
    </div>
  ),
}

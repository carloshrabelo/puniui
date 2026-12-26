import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { TextareaAutosize } from '../../../components/ui/textarea-autosize'

const meta = {
  title: 'Components/Utils/Textarea Autosize',
  component: TextareaAutosize,
  tags: ['beta'],
  args: {
    label: 'Description',
    placeholder: 'What happens at the event?',
    minRows: 2,
    maxRows: 6,
    size: 'medium',
    error: false,
    disabled: false,
  },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] } },
} satisfies Meta<typeof TextareaAutosize>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Controlled: Story = {
  render: function Render() {
    const [text, setText] = useState('Salsa and bachata night.\nBeginner class at 21h, social from 22h.')
    return (
      <TextareaAutosize
        label="Description"
        value={text}
        onChange={(event) => setText(event.target.value)}
        minRows={3}
        helperText={`${text.length} characters`}
        fullWidth
      />
    )
  },
}

export const NoLimit: Story = {
  name: 'Without a maximum',
  args: { maxRows: undefined, minRows: 1, label: 'Note', placeholder: 'One line to start' },
}

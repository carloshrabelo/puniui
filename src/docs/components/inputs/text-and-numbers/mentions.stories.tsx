import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Avatar } from '../../../../components/ui/avatar'
import { type MentionOption, Mentions, type MentionsProps } from '../../../../components/ui/mentions'

const people: MentionOption[] = ['Ana Lima', 'Bruno Costa', 'Carla Dias', 'Diogo Rocha', 'Eva Martins', 'Filipe Nunes'].map((name) => ({
  value: name.toLowerCase().replace(' ', '.'),
  label: name,
  icon: <Avatar name={name} size="small" />,
}))
const tags: MentionOption[] = ['salsa', 'bachata', 'kizomba', 'zouk', 'beginners', 'outdoor'].map((tag) => ({ value: tag }))

function Comment(props: Partial<MentionsProps>) {
  const [value, setValue] = useState(props.value ?? '')
  return (
    <Mentions
      label="Comment"
      options={people}
      placeholder="Type @ to mention someone"
      {...props}
      value={value}
      onChange={setValue}
      fullWidth
    />
  )
}

const meta = {
  title: 'Components/Inputs/Text & numbers/Mentions',
  component: Mentions,
  tags: ['beta'],
  args: {
    label: 'Comment',
    value: '',
    onChange: () => {},
    options: people,
    prefix: '@',
    rows: 3,
    size: 'medium',
    disabled: false,
    error: false,
  },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] }, options: { control: false } },
  render: ({ rows, size, disabled, error, helperText }) => (
    <div className="min-h-80 max-w-md">
      <Comment rows={rows} size={size} disabled={disabled} error={error} helperText={helperText} />
    </div>
  ),
} satisfies Meta<typeof Mentions>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Prefixes: Story = {
  name: 'Several prefixes',
  render: () => (
    <div className="min-h-80 max-w-md">
      <Comment
        label="Post"
        prefix={['@', '#']}
        options={(prefix) => (prefix === '#' ? tags : people)}
        placeholder="@ for people, # for tags"
        value="Who is coming to the #salsa night? "
      />
    </div>
  ),
}

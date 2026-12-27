import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMemo, useRef, useState } from 'react'
import { Avatar } from '../../../../components/ui/avatar'
import { Button } from '../../../../components/ui/button'
import {
  formattingPlugin,
  hashtagsPlugin,
  historyPlugin,
  type MentionPerson,
  type MentionPrefix,
  mentionsPlugin,
  type RichTextEditorApi,
  type RichTextEditorProps,
  type RichTextPlugin,
  RichTextEditor,
  RichTextView,
} from '../../../../components/ui/rich-text-editor'

const person = (name: string, group?: string, description?: string): MentionPerson => ({
  handle: name.toLowerCase().replace(' ', '.'),
  name,
  group,
  description,
  icon: <Avatar name={name} size="small" />,
})

const people: MentionPerson[] = [
  person('Ana Lima', 'DJs', 'Salsa · Bachata'),
  person('Bruno Costa', 'DJs', 'Kizomba'),
  person('Carla Dias', 'Teachers', 'Salsa'),
  person('Diogo Rocha', 'Teachers', 'Zouk'),
  person('Eva Martins', 'Organisers'),
  person('Filipe Nunes', 'Organisers'),
]

const prefixes: MentionPrefix[] = [
  { key: 'none', label: 'None', text: '' },
  { key: 'dj', label: 'DJ', text: 'DJ ', title: '"DJ @name"' },
  { key: 'teacher', label: 'Teacher', text: 'Teacher ', title: '"Teacher @name"' },
  { key: 'class', label: 'Class with', text: 'Class with ', title: '"Class with @name"' },
]

const tags = ['salsa', 'bachata', 'kizomba', 'zouk', 'beginners', 'outdoor', 'social']

const sample =
  '*Salsa night* on Saturday 🎉\n\nDJ @ana.lima and @bruno.costa on the decks, class with @carla.dias at 9pm.\n\n- _Beginners_ welcome\n- ~Free~ entry before 10pm\n\n> Bring comfy shoes #salsa #social'

/** The editor with its value shown underneath, as the plugins store it. */
function Editor({ value: initial = '', showValue = true, ...props }: Partial<RichTextEditorProps> & { showValue?: boolean }) {
  const [value, setValue] = useState(initial)
  const plugins = useMemo(
    () => props.plugins ?? [formattingPlugin(), mentionsPlugin({ people }), hashtagsPlugin({ tags }), historyPlugin()],
    [props.plugins],
  )
  return (
    <div className="flex max-w-xl flex-col gap-3">
      <RichTextEditor
        label="Description"
        placeholder="Tell people about the event"
        {...props}
        plugins={plugins}
        value={value}
        onChange={setValue}
        fullWidth
      />
      {showValue && (
        <pre className="m-0 max-h-40 overflow-auto rounded-xl border-2 border-border bg-card p-3 font-mono text-xs whitespace-pre-wrap">
          {value || ' '}
        </pre>
      )}
    </div>
  )
}

const meta = {
  title: 'Components/Inputs/Text & numbers/Rich Text Editor',
  component: RichTextEditor,
  subcomponents: { RichTextView },
  tags: ['beta'],
  args: {
    label: 'Description',
    value: sample,
    onChange: () => {},
    placeholder: 'Tell people about the event',
    rows: 4,
    size: 'medium',
    toolbar: true,
    disabled: false,
    readOnly: false,
    error: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium'] },
    plugins: { control: false },
    value: { control: false },
  },
  render: ({ label, placeholder, rows, size, toolbar, disabled, readOnly, error, helperText }) => (
    <div className="min-h-96">
      <Editor
        value={sample}
        label={label}
        placeholder={placeholder}
        rows={rows}
        size={size}
        toolbar={toolbar}
        disabled={disabled}
        readOnly={readOnly}
        error={error}
        helperText={helperText}
      />
    </div>
  ),
} satisfies Meta<typeof RichTextEditor>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Mentions: Story = {
  render: () => (
    <div className="min-h-96">
      <Editor
        label="Line-up"
        placeholder="Type @ to add someone"
        value="Music by DJ @ana.lima, "
        plugins={[mentionsPlugin({ people, prefixes })]}
      />
    </div>
  ),
}

export const Markdown: Story = {
  render: () => (
    <div className="min-h-80">
      <Editor
        label="Notes"
        value="**Bold**, *italic* and ~~strikethrough~~ are stored as Markdown."
        plugins={[formattingPlugin({ syntax: 'markdown', formats: ['bold', 'italic', 'strike', 'code', 'bullet'] }), historyPlugin()]}
      />
    </div>
  ),
}

const EMOJIS: [name: string, emoji: string][] = [
  ['tada', '🎉'],
  ['fire', '🔥'],
  ['dancer', '💃'],
  ['man_dancing', '🕺'],
  ['notes', '🎶'],
  ['heart', '❤️'],
  ['star', '⭐'],
  ['pin', '📍'],
  ['calendar', '📅'],
  ['clock', '⏰'],
]

/** Links: a decoration only. Emoji: suggestions after ":", which insert the emoji. */
const linksPlugin: RichTextPlugin = {
  name: 'links',
  decorate: (text) =>
    [...text.matchAll(/https?:\/\/[^\s]+[^\s.,;:!?)]/g)].map((match) => ({
      start: match.index,
      end: match.index + match[0].length,
      className: 'text-primary-ink underline underline-offset-2',
    })),
}

const emojiPlugin: RichTextPlugin = {
  name: 'emoji',
  suggest: {
    label: 'Emoji',
    match: (before) => {
      const match = before.match(/(?<!\S):([a-z_]{1,20})$/)
      return match ? { start: match.index!, query: match[1] } : null
    },
    items: (query) =>
      EMOJIS.filter(([name]) => name.includes(query)).map(([name, emoji]) => ({
        key: name,
        label: `:${name}:`,
        icon: <span className="text-base">{emoji}</span>,
        text: emoji,
      })),
  },
  toolbar: [
    {
      key: 'party',
      label: 'Insert 🎉',
      icon: <span className="text-base leading-none">🎉</span>,
      run: (editor) => editor.insertText('🎉'),
    },
  ],
}

export const CustomPlugin: Story = {
  name: 'Writing a plugin',
  render: () => (
    <div className="min-h-80">
      <Editor
        label="Message"
        placeholder="Type :fi for emoji"
        value="Tickets at https://example.com/tickets :fi"
        plugins={[linksPlugin, emojiPlugin]}
      />
    </div>
  ),
}

export const View: Story = {
  name: 'Showing the value',
  render: () => (
    <RichTextView
      value={sample}
      plugins={[formattingPlugin(), mentionsPlugin({ people }), hashtagsPlugin()]}
      className="max-w-xl rounded-2xl border-2 border-border bg-card p-4"
    />
  ),
}

function WithApi() {
  const [value, setValue] = useState('Hello ')
  const editor = useRef<RichTextEditorApi>(null)
  const plugins = useMemo(() => [formattingPlugin({ formats: ['bold', 'italic'] }), mentionsPlugin({ people, buttonLabel: null })], [])
  return (
    <div className="flex max-w-xl flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button size="small" variant="secondary" onClick={() => editor.current?.insertText('@ana.lima ')}>
          Mention Ana
        </Button>
        <Button size="small" variant="secondary" onClick={() => editor.current?.transformSelection((text) => text.toUpperCase())}>
          Uppercase selection
        </Button>
        <Button
          size="small"
          variant="secondary"
          onClick={() => editor.current?.replace({ start: 0, end: editor.current.getText().length }, '')}
        >
          Clear
        </Button>
      </div>
      <RichTextEditor ref={editor} label="Message" value={value} onChange={setValue} plugins={plugins} rows={3} fullWidth />
    </div>
  )
}

export const Api: Story = {
  name: 'Using the API',
  render: () => <WithApi />,
}

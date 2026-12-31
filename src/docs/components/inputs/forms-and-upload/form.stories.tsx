import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../../components/ui/button'
import { Checkbox } from '../../../../components/ui/checkbox'
import { DatePicker } from '../../../../components/ui/date'
import { Form, FormField, useForm } from '../../../../components/ui/form'
import { NumberField } from '../../../../components/ui/number-field'
import { RadioGroup } from '../../../../components/ui/radio-group'
import { Select } from '../../../../components/ui/select'
import { Slider } from '../../../../components/ui/slider'
import { Switch } from '../../../../components/ui/switch'
import { TextField } from '../../../../components/ui/text-field'
import { TimeField } from '../../../../components/ui/time-field'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const styles = [
  { value: 'salsa', label: 'Salsa' },
  { value: 'bachata', label: 'Bachata' },
  { value: 'kizomba', label: 'Kizomba' },
] as const

type Style = (typeof styles)[number]['value']

function Result({ data }: { data: unknown }) {
  if (!data) return null
  return (
    <pre role="status" className="m-0 max-w-md overflow-auto rounded-xl bg-muted p-3 text-xs">
      {JSON.stringify(data, null, 2)}
    </pre>
  )
}

function SignUp() {
  const [sent, setSent] = useState<unknown>(null)
  const form = useForm({
    initialValues: {
      name: '',
      email: '',
      style: '' as Style | '',
      level: null as 'beginner' | 'improver' | 'advanced' | null,
      guests: 1 as number | null,
      date: '2026-12-31',
      time: '21:00' as string | null,
      budget: 20,
      reminders: true,
      terms: false,
    },
    onSubmit: async (values) => {
      await wait(400)
      setSent(values)
    },
  })
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Form form={form} className="w-full max-w-xs">
        <FormField form={form} name="name" label="Name" rules={[{ required: true }, { min: 2 }]}>
          {(field) => <TextField label="Name" autoComplete="name" {...field.input} />}
        </FormField>
        <FormField
          form={form}
          name="email"
          label="Email"
          helperText="We send the ticket here."
          rules={[{ required: true }, { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter an email like ana@example.com.' }]}
        >
          {(field) => <TextField label="Email" type="email" autoComplete="email" {...field.input} />}
        </FormField>
        <FormField form={form} name="style" label="Style" rules={[{ required: true, message: 'Choose a style.' }]}>
          {(field) => <Select label="Style" placeholder="Choose a style" options={styles} {...field.control} />}
        </FormField>
        <FormField form={form} name="level" rules={[{ required: true, message: 'Choose your level.' }]}>
          {(field) => (
            <RadioGroup
              label="Level"
              row
              options={[
                { value: 'beginner', label: 'Beginner' },
                { value: 'improver', label: 'Improver' },
                { value: 'advanced', label: 'Advanced' },
              ]}
              {...field.control}
            />
          )}
        </FormField>
        <FormField form={form} name="guests" label="Guests" rules={[{ required: true }, { min: 1 }, { max: 6 }]}>
          {(field) => <NumberField label="Guests" min={0} max={10} {...field.control} />}
        </FormField>
        <div className="flex flex-wrap gap-3">
          <FormField form={form} name="date">
            {(field) => <DatePicker label="Date" trigger="button" className="w-auto min-w-44" {...field.control} />}
          </FormField>
          <FormField form={form} name="time" label="Time" rules={[{ required: true }]}>
            {(field) => <TimeField label="Time" minuteStep={15} className="w-32" {...field.control} />}
          </FormField>
        </div>
        <FormField form={form} name="budget" rules={[{ min: 10, message: 'Tickets start at €10.' }]} showError>
          {(field) => <Slider label="Budget" min={0} max={60} step={5} formatValue={(v) => `€${v}`} {...field.control} />}
        </FormField>
        <FormField form={form} name="reminders">
          {(field) => <Switch label="Remind me the day before" {...field.toggle} />}
        </FormField>
        <FormField form={form} name="terms" rules={[{ required: true, message: 'Accept the house rules to sign up.' }]} showError>
          {(field) => <Checkbox label="I accept the house rules" aria-describedby={field.messageId} {...field.toggle} />}
        </FormField>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={form.submitting}>
            Sign up
          </Button>
          <Button type="reset" variant="ghost" disabled={!form.dirty}>
            Reset
          </Button>
        </div>
      </Form>
      <Result data={sent} />
    </div>
  )
}

const meta = {
  title: 'Components/Inputs/Forms & upload/Form',
  component: FormField,
  subcomponents: { Form },
  tags: ['beta'],
  parameters: { controls: { disable: true } },
  render: () => <SignUp />,
} satisfies Meta<typeof FormField>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  args: { form: undefined as never, name: '', children: () => null },
}

const taken = ['ana', 'bruno', 'admin']

function AsyncCheck() {
  const form = useForm({ initialValues: { username: '' } })
  return (
    <Form form={form} className="w-full max-w-xs">
      <FormField
        form={form}
        name="username"
        label="Username"
        rules={[
          { required: true },
          { pattern: /^[a-z0-9_]+$/, message: 'Use lowercase letters, digits and _.' },
          {
            validate: async (value) => {
              await wait(600)
              return taken.includes(value) ? `"${value}" is taken.` : undefined
            },
          },
        ]}
      >
        {(field) => (
          <TextField
            label="Username"
            {...field.input}
            helperText={field.validating ? 'Checking…' : (field.helperText ?? 'Try "ana" to see a taken name.')}
          />
        )}
      </FormField>
      <Button type="submit" className="self-start">
        Save
      </Button>
    </Form>
  )
}

export const AsyncValidation: Story = { ...Basic, name: 'Async validation', render: () => <AsyncCheck /> }

function Passwords() {
  const form = useForm({ initialValues: { password: '', confirm: '' } })
  return (
    <Form form={form} className="w-full max-w-xs">
      <FormField form={form} name="password" label="Password" rules={[{ required: true }, { min: 8 }]}>
        {(field) => <TextField label="Password" type="password" autoComplete="new-password" {...field.input} />}
      </FormField>
      <FormField
        form={form}
        name="confirm"
        label="Confirmation"
        rules={[{ required: true }, { validate: (value, values) => value !== values.password && 'The passwords do not match.' }]}
      >
        {(field) => <TextField label="Repeat the password" type="password" autoComplete="new-password" {...field.input} />}
      </FormField>
      <Button type="submit" className="self-start">
        Change password
      </Button>
    </Form>
  )
}

export const ComparingFields: Story = { ...Basic, name: 'Comparing fields', render: () => <Passwords /> }

function ServerErrors() {
  const [saved, setSaved] = useState(false)
  const form = useForm({
    initialValues: { venue: 'Miradouro' },
    onSubmit: async ({ venue }) => {
      await wait(500)
      if (venue.trim().toLowerCase() === 'miradouro') return { venue: 'A venue with this name already exists.' }
      setSaved(true)
    },
  })
  return (
    <Form form={form} className="w-full max-w-xs">
      <FormField form={form} name="venue" label="Venue" rules={[{ required: true }]}>
        {(field) => <TextField label="Venue name" {...field.input} />}
      </FormField>
      <Button type="submit" loading={form.submitting} className="self-start">
        Add venue
      </Button>
      {saved && (
        <p role="status" className="m-0 text-sm font-bold text-success-ink">
          Venue added.
        </p>
      )}
    </Form>
  )
}

export const SubmitErrors: Story = { ...Basic, name: 'Errors from the server', render: () => <ServerErrors /> }

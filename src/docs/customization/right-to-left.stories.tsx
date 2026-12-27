import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Alert } from '../../components/ui/alert'
import { Breadcrumbs } from '../../components/ui/breadcrumbs'
import { Button } from '../../components/ui/button'
import { Slider } from '../../components/ui/slider'
import { Switch } from '../../components/ui/switch'
import { TextField } from '../../components/ui/text-field'

/** A few components inside `dir="rtl"`, to show what flips and what does not. */
function RtlSample() {
  const [on, setOn] = useState(true)
  const [price, setPrice] = useState(20)
  return (
    <div dir="rtl" lang="ar" className="flex max-w-md flex-col gap-4">
      <Breadcrumbs items={[{ label: 'الرئيسية', href: '#' }, { label: 'لشبونة', href: '#' }, { label: 'الأماكن' }]} />
      <TextField label="الاسم" placeholder="اكتب اسمك" />
      <Alert severity="info">تظهر الأوقات بتوقيت لشبونة.</Alert>
      <div className="flex flex-wrap gap-2">
        <Button>انضم</Button>
        <Button variant="secondary">شارك</Button>
      </div>
      <Switch label="التذكيرات" checked={on} onChange={setOn} />
      <Slider
        label="السعر"
        value={price}
        onChange={setPrice}
        max={50}
        marks={[
          { value: 0, label: '0' },
          { value: 50, label: '50' },
        ]}
      />
    </div>
  )
}

const meta = {
  title: 'Customization/Right-to-left',
  component: RtlSample,
  tags: ['beta'],
} satisfies Meta<typeof RtlSample>

export default meta
type Story = StoryObj<typeof meta>

export const Sample: Story = {}

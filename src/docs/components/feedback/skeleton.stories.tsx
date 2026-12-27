import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'
import { Avatar } from '../../../components/ui/avatar'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { Skeleton, SkeletonRegion } from '../../../components/ui/skeleton'
import {
  SkeletonCalendar,
  SkeletonCard,
  SkeletonChat,
  SkeletonComments,
  SkeletonForm,
  SkeletonList,
  SkeletonMediaGrid,
  SkeletonProfile,
  SkeletonStats,
  SkeletonTable,
} from '../../../components/ui/skeleton-recipes'

const meta = {
  title: 'Components/Feedback/Skeleton',
  component: Skeleton,
  tags: ['beta'],
  argTypes: {
    variant: { control: 'select', options: ['rounded', 'rectangular', 'circular', 'text', 'button', 'chip', 'input'] },
    animation: { control: 'inline-radio', options: ['pulse', 'wave', 'none'] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
  args: { className: 'h-6 w-48' },
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

const label = 'text-xs font-bold text-muted-foreground'

export const Variants: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <div className="flex flex-col gap-2">
        <span className={label}>text, 3 lines</span>
        <Skeleton variant="text" lines={3} />
      </div>
      <div className="flex flex-col gap-2">
        <span className={label}>rounded · rectangular</span>
        <div className="flex flex-wrap gap-3">
          <Skeleton className="h-16 flex-1" />
          <Skeleton variant="rectangular" className="h-16 flex-1" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className={label}>circular: small, medium, large</span>
        <div className="flex flex-wrap items-center gap-3">
          <Skeleton variant="circular" size="small" />
          <Skeleton variant="circular" />
          <Skeleton variant="circular" size="large" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className={label}>button · chip</span>
        <div className="flex flex-wrap items-center gap-3">
          <Skeleton variant="button" />
          <Skeleton variant="button" size="small" />
          <Skeleton variant="chip" />
          <Skeleton variant="chip" size="small" />
        </div>
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        <span className={label}>input</span>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Skeleton variant="input" />
          <Skeleton variant="input" size="small" />
        </div>
      </div>
    </div>
  ),
}

export const Animations: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
      {(['pulse', 'wave', 'none'] as const).map((animation) => (
        <div key={animation} className="flex flex-col gap-3">
          <span className={label}>{animation}</span>
          <div className="flex flex-wrap items-center gap-3">
            <Skeleton variant="circular" animation={animation} />
            <Skeleton variant="text" animation={animation} lines={2} />
          </div>
          <Skeleton animation={animation} className="h-24 w-full" />
        </div>
      ))}
    </div>
  ),
}

export const CardPlaceholder: Story = {
  render: () => (
    <Card className="flex max-w-sm flex-col gap-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex flex-wrap gap-2">
        <Skeleton variant="chip" />
        <Skeleton variant="chip" className="w-20" />
      </div>
    </Card>
  ),
}

export const Recipes: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-3">
        <span className={label}>SkeletonCard · SkeletonList</span>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <SkeletonCard />
          <SkeletonList />
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <span className={label}>SkeletonStats</span>
        <SkeletonStats />
      </section>
      <section className="flex flex-col gap-3">
        <span className={label}>SkeletonTable</span>
        <SkeletonTable />
      </section>
      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <span className={label}>SkeletonForm</span>
          <SkeletonForm />
        </div>
        <div className="flex flex-col gap-3">
          <span className={label}>SkeletonCalendar</span>
          <SkeletonCalendar />
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <span className={label}>SkeletonProfile</span>
        <SkeletonProfile />
      </section>
      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <span className={label}>SkeletonComments</span>
          <SkeletonComments />
        </div>
        <div className="flex flex-col gap-3">
          <span className={label}>SkeletonChat</span>
          <SkeletonChat />
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <span className={label}>SkeletonMediaGrid</span>
        <SkeletonMediaGrid />
      </section>
    </div>
  ),
}

// Reloads every few seconds, so the switch between the skeleton and the content can be seen.
function useFakeLoading() {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1800)
    return () => clearTimeout(timer)
  }, [loading])
  return [loading, () => setLoading(true)] as const
}

export const WrappingContent: Story = {
  render: function Render() {
    const [loading, reload] = useFakeLoading()
    return (
      <div className="flex flex-col items-start gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Skeleton variant="circular" loading={loading}>
            <Avatar name="Ana Lima" />
          </Skeleton>
          <div className="flex flex-col gap-1">
            <Skeleton variant="text" loading={loading}>
              <strong>Ana Lima</strong>
            </Skeleton>
            <Skeleton variant="text" loading={loading}>
              <span className="text-sm text-muted-foreground">Teacher at Miradouro</span>
            </Skeleton>
          </div>
        </div>
        <Skeleton variant="button" loading={loading}>
          <Button>Book a class</Button>
        </Skeleton>
        <Button variant="ghost" size="small" onClick={reload}>
          Load again
        </Button>
      </div>
    )
  },
}

export const Region: Story = {
  render: function Render() {
    const [loading, reload] = useFakeLoading()
    return (
      <div className="flex flex-col items-start gap-4">
        <SkeletonRegion loading={loading} loadingText="Loading teachers…" skeleton={<SkeletonList rows={2} />} className="w-full max-w-md">
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            <li className="flex flex-wrap items-center gap-3">
              <Avatar name="Ana Lima" />
              <div>
                <strong>Ana Lima</strong>
                <div className="text-sm text-muted-foreground">Salsa and bachata</div>
              </div>
            </li>
            <li className="flex flex-wrap items-center gap-3">
              <Avatar name="Bruno Costa" />
              <div>
                <strong>Bruno Costa</strong>
                <div className="text-sm text-muted-foreground">Kizomba</div>
              </div>
            </li>
          </ul>
        </SkeletonRegion>
        <Button variant="ghost" size="small" onClick={reload}>
          Load again
        </Button>
      </div>
    )
  },
}

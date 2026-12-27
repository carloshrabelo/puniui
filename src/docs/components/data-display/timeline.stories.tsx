import type { Meta, StoryObj } from '@storybook/react-vite'
import { Timeline, TimelineItem } from '../../../components/ui/timeline'

const Music = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="size-4">
    <path d="M9 18V6l10-2v12" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="16.5" cy="16" r="2.5" />
  </svg>
)
const Door = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="size-4">
    <path d="M5 21V4h11v17M3 21h18M13 12h.01" />
  </svg>
)

const day = [
  { time: '19:30', title: 'Doors open', text: 'Welcome drink at the bar.' },
  { time: '20:00', title: 'Beginner class', text: 'Basic steps, no partner needed.' },
  { time: '21:00', title: 'Performance', text: 'The teachers show what is coming next month.' },
  { time: '22:00', title: 'Social dancing', text: 'DJ until 02:00.' },
]

const Content = ({ title, text }: { title: string; text: string }) => (
  <>
    <p className="m-0 font-bold">{title}</p>
    <p className="m-0 text-sm text-muted-foreground">{text}</p>
  </>
)

const meta = {
  title: 'Components/Data display/Timeline',
  component: Timeline,
  subcomponents: { TimelineItem },
  tags: ['beta'],
  args: { position: 'right', children: null },
  argTypes: { position: { control: 'inline-radio', options: ['right', 'left', 'alternate'] } },
  render: (args) => (
    <Timeline {...args} className="max-w-md">
      {day.map((step) => (
        <TimelineItem key={step.time}>
          <Content {...step} />
        </TimelineItem>
      ))}
    </Timeline>
  ),
} satisfies Meta<typeof Timeline>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Opposite: Story = {
  name: 'Opposite content',
  render: () => (
    <Timeline className="max-w-md">
      {day.map((step) => (
        <TimelineItem key={step.time} opposite={step.time}>
          <Content {...step} />
        </TimelineItem>
      ))}
    </Timeline>
  ),
}

export const Alternate: Story = {
  render: () => (
    <Timeline position="alternate" className="max-w-lg">
      {day.map((step) => (
        <TimelineItem key={step.time} opposite={step.time}>
          <Content {...step} />
        </TimelineItem>
      ))}
    </Timeline>
  ),
}

export const Dots: Story = {
  name: 'Dots and icons',
  render: () => (
    <Timeline className="max-w-md">
      <TimelineItem icon={<Door />} color="grey" opposite="19:30">
        <Content {...day[0]} />
      </TimelineItem>
      <TimelineItem color="success" opposite="20:00">
        <Content {...day[1]} />
      </TimelineItem>
      <TimelineItem color="warning" variant="outlined" opposite="21:00">
        <Content {...day[2]} />
      </TimelineItem>
      <TimelineItem icon={<Music />} opposite="22:00">
        <Content {...day[3]} />
      </TimelineItem>
    </Timeline>
  ),
}

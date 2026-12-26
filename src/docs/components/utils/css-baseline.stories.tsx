import type { Meta, StoryObj } from '@storybook/react-vite'
import { Spinner } from '../../../components/ui/spinner'

/** A sample of what the base layer of `theme.css` styles: page colours, fonts, headings and borders. */
function BaselineSample() {
  return (
    <div className="flex max-w-lg flex-col gap-3">
      <h1 className="m-0 text-3xl font-bold">Lisbon Dance</h1>
      <h2 className="m-0 text-2xl font-bold">This week</h2>
      <h3 className="m-0 text-xl font-bold">Friday</h3>
      <p className="m-0">
        Body text uses Nunito at semibold, in the foreground colour on the background colour, with font smoothing. A{' '}
        <a href="#baseline" className="text-primary-ink underline">
          link
        </a>{' '}
        gets its look from classes, not from the baseline.
      </p>
      <div className="border-2 p-3 text-sm">An element with only `border-2` gets the theme's border colour.</div>
      <div className="flex items-center gap-2 text-sm">
        <Spinner color="primary" /> With reduced motion, animations and transitions stop at once.
      </div>
    </div>
  )
}

const meta = {
  title: 'Components/Utils/CSS Baseline',
  component: BaselineSample,
  tags: ['beta'],
} satisfies Meta<typeof BaselineSample>

export default meta
type Story = StoryObj<typeof meta>

export const Sample: Story = {}

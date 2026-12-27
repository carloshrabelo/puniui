import type { Meta, StoryObj } from '@storybook/react-vite'
import type { CSSProperties } from 'react'
import { Button, type ButtonProps } from '../../components/ui/button'
import { cn } from '../../lib/utils'

/** One-off: classes in `className` win over the component's own (tailwind-merge drops the conflicting ones). */
function OneOff() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Default</Button>
      <Button className="rounded-full px-8">Round</Button>
      <Button variant="secondary" className="w-full sm:w-auto">
        Full width on phones
      </Button>
    </div>
  )
}

/** Reusable: a component of your own that wraps PuniUI's with fixed props and classes. */
function PillButton({ className, ...props }: ButtonProps) {
  return <Button size="small" className={cn('rounded-full', className)} {...props} />
}

function Reusable() {
  return (
    <div className="flex flex-wrap gap-3">
      <PillButton>Salsa</PillButton>
      <PillButton variant="secondary">Bachata</PillButton>
      <PillButton color="success">Kizomba</PillButton>
    </div>
  )
}

/** Theme: override the variables on an element, and every component inside picks them up. */
function Themed() {
  // The ink (the colour as text) needs a lighter shade on the dark background, so it is set per mode.
  const teal = { '--primary': '#0f766e', '--primary-shadow': '#115e59', '--ring': '#0f766e' } as CSSProperties
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Button>Purple</Button>
      <div style={teal} className="flex flex-wrap items-center gap-3 [--primary-ink:#0f766e] dark:[--primary-ink:#5eead4]">
        <Button>Teal</Button>
        <a href="#teal" className="font-bold text-primary-ink">
          A teal link
        </a>
      </div>
    </div>
  )
}

const meta = {
  title: 'Customization/How to customize',
  component: OneOff,
  tags: ['beta'],
} satisfies Meta<typeof OneOff>

export default meta
type Story = StoryObj<typeof meta>

export const OneOffCustomization: Story = { name: 'One-off customization' }

export const ReusableComponent: Story = { name: 'Reusable component', render: () => <Reusable /> }

export const ThemeVariables: Story = { name: 'Theme variables', render: () => <Themed /> }

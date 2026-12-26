import type { Meta, StoryObj } from '@storybook/react-vite'
import { useHydrated } from '../../hooks/use-hydrated'

function Demo() {
  const hydrated = useHydrated()
  return (
    <p className="m-0">
      {hydrated ? (
        <>
          Your time zone is <strong data-testid="zone">{Intl.DateTimeFormat().resolvedOptions().timeZone}</strong>.
        </>
      ) : (
        'Loading your time zone…'
      )}
    </p>
  )
}

const meta = {
  title: 'Hooks/useHydrated',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }

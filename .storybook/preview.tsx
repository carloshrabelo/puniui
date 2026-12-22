import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import './preview.css'
import type { Preview } from '@storybook/react-vite'

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Colour mode of the components',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    // Each story renders inside its own themed surface, so docs pages can show dark examples on a light page.
    (Story, { globals }) => (
      <div className={`${globals.theme === 'dark' ? 'dark' : ''} rounded-xl bg-background p-6 font-sans font-semibold text-foreground`}>
        <Story />
      </div>
    ),
  ],
}

export default preview

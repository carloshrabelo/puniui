import { Source as StorybookSource } from '@storybook/addon-docs/blocks'
import type { ComponentProps } from 'react'
import { CopyButton } from '../../components/ui/copy-button'

type SourceProps = Omit<ComponentProps<typeof StorybookSource>, 'code'> & { code: string }

/** Storybook's code block, for its syntax colours, in the theme's frame and with PuniUI's CopyButton. */
export function Source(props: SourceProps) {
  return (
    <div className="docs-source sb-unstyled relative my-6 overflow-hidden rounded-2xl border-2 border-b-4 border-border bg-card">
      <StorybookSource {...props} />
      <div className="absolute top-1.5 right-1.5 rounded-xl bg-card">
        <CopyButton size="small" text={props.code} label="Copy code" />
      </div>
    </div>
  )
}

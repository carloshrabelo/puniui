import { useClipboard } from '../../hooks/use-clipboard'
import { IconButton, type IconButtonProps } from './button'
import { CheckIcon, CopyIcon, XIcon } from './icons'
import { Swap } from './swap'

export type CopyButtonProps = Omit<Extract<IconButtonProps, { href?: undefined }>, 'icon' | 'label' | 'onCopy'> & {
  /** What goes to the clipboard. */
  text: string
  /** Accessible name, also the tooltip. Say what it copies when it is not obvious: "Copy link". */
  label?: string
  /** Announced to screen readers after the copy. */
  copiedText?: string
  /** Announced when the browser refuses, e.g. on a page without HTTPS. */
  errorText?: string
  /** Called after each try, with whether it worked. */
  onCopy?: (copied: boolean) => void
}

/** A button that copies a text and shows a check for two seconds, or an ✕ when the browser refuses. */
export function CopyButton({
  text,
  label = 'Copy',
  copiedText = 'Copied',
  errorText = 'Could not copy',
  onCopy,
  onClick,
  ...props
}: CopyButtonProps) {
  const { copy, copied, error } = useClipboard()
  return (
    <>
      <IconButton
        {...props}
        label={label}
        icon={
          <Swap
            active={copied || error !== null}
            on={error ? <XIcon className="size-5 text-destructive-ink" /> : <CheckIcon className="size-5 text-success-ink" />}
            off={<CopyIcon className="size-5" />}
          />
        }
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) void copy(text).then(onCopy)
        }}
      />
      <span role="status" className="sr-only">
        {error ? errorText : copied ? copiedText : ''}
      </span>
    </>
  )
}

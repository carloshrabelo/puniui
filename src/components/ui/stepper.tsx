import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type Step = {
  label: string
  /** Smaller text under the label. */
  description?: ReactNode
  /** Marks the step as optional ("Optional" under the label, or your own text). */
  optional?: boolean | string
  /** Red, with a "!" instead of the number. */
  error?: boolean
  /** Content shown under the active step (vertical only). */
  content?: ReactNode
}

export type StepperProps = {
  steps: readonly Step[]
  /** The current step, from 0. Steps before it are done; `steps.length` means all done. */
  activeStep: number
  orientation?: 'horizontal' | 'vertical'
  /** Horizontal: labels under the circles instead of next to them. */
  alternativeLabel?: boolean
  /** Makes the steps buttons, to go to any of them (non-linear). */
  onStepClick?: (index: number) => void
  /** Accessible name of the list. */
  label?: string
  /** Read after the label of a finished step. */
  completedText?: string
  optionalText?: string
  className?: string
}

const Check = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={3.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4"
  >
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

/** The steps of a process, the current one highlighted and the finished ones checked. */
export function Stepper({
  steps,
  activeStep,
  orientation = 'horizontal',
  alternativeLabel = false,
  onStepClick,
  label = 'Progress',
  completedText = '(completed)',
  optionalText = 'Optional',
  className,
}: StepperProps) {
  const vertical = orientation === 'vertical'
  const below = !vertical && alternativeLabel

  return (
    <ol aria-label={label} className={cn('m-0 flex list-none p-0', vertical ? 'flex-col' : 'items-start', className)}>
      {steps.map((step, index) => {
        const done = index < activeStep
        const active = index === activeStep
        const last = index === steps.length - 1
        const circle = (
          <span
            aria-hidden="true"
            className={cn(
              'inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-extrabold tabular-nums transition-colors',
              step.error
                ? 'border-destructive bg-destructive text-destructive-foreground'
                : done
                  ? 'border-primary bg-primary text-primary-foreground'
                  : active
                    ? 'border-primary bg-card text-primary-ink ring-4 ring-primary/20'
                    : 'border-border bg-card text-muted-foreground',
            )}
          >
            {step.error ? '!' : done ? <Check /> : index + 1}
          </span>
        )
        const optional = step.optional && (typeof step.optional === 'string' ? step.optional : optionalText)
        const text = (
          <span
            className={cn(
              'flex flex-col',
              below && 'items-center text-center',
              // A horizontal stepper on a phone shows only the current step's text; the others stay for screen readers.
              !vertical && !below && !active && 'sr-only sm:not-sr-only',
            )}
          >
            <span
              className={cn(
                'text-sm font-bold',
                step.error ? 'text-destructive-ink' : active || done ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {step.label}
              {done && <span className="sr-only"> {completedText}</span>}
            </span>
            {(optional || step.description) && <span className="text-xs text-muted-foreground">{step.description ?? optional}</span>}
          </span>
        )
        const head = (
          <span className={cn('flex gap-3', below ? 'flex-col items-center gap-2' : 'items-center')}>
            {circle}
            {text}
          </span>
        )
        const connector = !last && (
          <span
            aria-hidden="true"
            className={cn(
              'rounded-full transition-colors',
              done ? 'bg-primary' : 'bg-border',
              vertical
                ? 'my-1 ml-[15px] min-h-6 w-0.5 flex-1'
                : below
                  ? 'absolute top-4 left-[calc(50%+24px)] h-0.5 w-[calc(100%-48px)]'
                  : 'mx-2 h-0.5 min-w-4 flex-1 sm:mx-3 sm:min-w-6',
            )}
          />
        )
        return (
          <li
            key={step.label}
            aria-current={active ? 'step' : undefined}
            className={cn('flex', vertical ? 'flex-col' : below ? 'relative flex-1 justify-center' : cn('items-center', !last && 'flex-1'))}
          >
            {onStepClick ? (
              <button
                type="button"
                onClick={() => onStepClick(index)}
                className="-m-1 cursor-pointer rounded-2xl p-1 text-left hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {head}
              </button>
            ) : (
              head
            )}
            {vertical ? (
              <div className="flex">
                {connector || <span className="ml-[15px] w-0.5" />}
                {active && step.content && <div className="flex-1 pt-1 pb-3 pl-6 text-sm">{step.content}</div>}
              </div>
            ) : (
              connector
            )}
          </li>
        )
      })}
    </ol>
  )
}

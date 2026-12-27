// Showcase sample: sign in, confirm a code sent by email, choose preferences, and finish.
import { MusicNotesIcon } from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Checkbox } from '../../../components/ui/checkbox'
import { ToggleChip } from '../../../components/ui/chip'
import { OtpField } from '../../../components/ui/otp-field'
import { ProgressBar } from '../../../components/ui/progress-bar'
import { Result } from '../../../components/ui/result'
import { Switch } from '../../../components/ui/switch'
import { TextField } from '../../../components/ui/text-field'

type Step = 'sign-in' | 'code' | 'preferences' | 'done'

const STEPS: readonly Step[] = ['sign-in', 'code', 'preferences', 'done']
const STEP_TITLES: Record<Step, string> = { 'sign-in': 'Sign in', code: 'Check your email', preferences: 'Make it yours', done: 'All set' }
const CODE = '246810'
const STYLES = ['Salsa', 'Bachata', 'Kizomba', 'Zouk', 'Tango', 'Swing', 'West Coast']
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Sign in with email and password, a one-time code with a wrong-code path, preferences and a finish. */
export function SignInOnboarding() {
  const [step, setStep] = useState<Step>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string; terms?: string }>({})
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [resent, setResent] = useState(false)
  const [reminders, setReminders] = useState(true)
  const [newsletter, setNewsletter] = useState(false)
  const [beginner, setBeginner] = useState(true)
  const [styles, setStyles] = useState<string[]>(['Kizomba'])

  const index = STEPS.indexOf(step)

  const signIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const found: typeof errors = {}
    if (!emailPattern.test(email)) found.email = 'Enter an email like ana@example.com.'
    if (password.length < 8) found.password = 'Use at least 8 characters.'
    if (!terms) found.terms = 'Accept the terms to create your account.'
    setErrors(found)
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    setStep('code')
  }

  const checkCode = (value: string) => {
    if (value === CODE) {
      setCodeError('')
      setStep('preferences')
    } else {
      setCodeError('That code is not right. Check the latest email and try again.')
    }
  }

  const restart = () => {
    setStep('sign-in')
    setPassword('')
    setTerms(false)
    setCode('')
    setCodeError('')
    setResent(false)
    setErrors({})
  }

  return (
    <div className="flex justify-center rounded-3xl bg-muted p-3 font-sans text-foreground sm:p-6">
      <section
        aria-labelledby="onboarding-title"
        className="flex w-full max-w-md flex-col gap-5 rounded-2xl border-2 border-b-4 border-border bg-background p-5 sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <MusicNotesIcon weight="bold" className="size-6" />
          </span>
          <span className="font-display text-lg font-bold">Lisbon Dance</span>
        </div>
        <ProgressBar value={index + 1} max={STEPS.length} label="Account setup" valueText={`Step ${index + 1} of ${STEPS.length}`} />
        <h2 id="onboarding-title" className="m-0 font-display text-2xl font-bold">
          {STEP_TITLES[step]}
        </h2>

        {step === 'sign-in' && (
          <form noValidate onSubmit={signIn} className="flex flex-col gap-4">
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={!!errors.email}
              helperText={errors.email}
              required
              fullWidth
            />
            <TextField
              label="Password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={!!errors.password}
              helperText={errors.password ?? 'At least 8 characters.'}
              required
              fullWidth
            />
            <div className="flex flex-col gap-1">
              <Checkbox
                label="I agree to the terms and the privacy policy."
                checked={terms}
                onChange={setTerms}
                aria-invalid={!!errors.terms}
                aria-describedby={errors.terms ? 'onboarding-terms-error' : undefined}
              />
              {errors.terms && (
                <p id="onboarding-terms-error" className="m-0 text-sm text-destructive-ink">
                  {errors.terms}
                </p>
              )}
            </div>
            <Button type="submit" fullWidth>
              Continue
            </Button>
          </form>
        )}

        {step === 'code' && (
          <div className="flex flex-col gap-4">
            <p className="m-0 text-muted-foreground">
              We sent a 6-digit code to <strong className="text-foreground">{email}</strong>. For this demo, the code is{' '}
              <strong className="text-foreground">{CODE}</strong>.
            </p>
            <OtpField
              label="Verification code"
              value={code}
              onChange={(value) => {
                setCode(value)
                if (codeError) setCodeError('')
              }}
              onComplete={checkCode}
              error={!!codeError}
              helperText={codeError || (resent ? 'A new code is on its way.' : undefined)}
              autoFocus
            />
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => checkCode(code)} disabled={code.length < 6}>
                Verify
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setResent(true)
                  setCode('')
                  setCodeError('')
                }}
              >
                Resend code
              </Button>
              <Button variant="ghost" onClick={() => setStep('sign-in')}>
                Change email
              </Button>
            </div>
          </div>
        )}

        {step === 'preferences' && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <h3 className="m-0 text-base font-bold" id="onboarding-styles">
                Styles you dance
              </h3>
              <div role="group" aria-labelledby="onboarding-styles" className="flex flex-wrap gap-2">
                {STYLES.map((style) => (
                  <ToggleChip
                    key={style}
                    pressed={styles.includes(style)}
                    onClick={() => setStyles(styles.includes(style) ? styles.filter((item) => item !== style) : [...styles, style])}
                  >
                    {style}
                  </ToggleChip>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="m-0 text-base font-bold">Notifications</h3>
              <Switch checked={reminders} onChange={setReminders} label="Remind me on the day of saved events" />
              <Switch checked={newsletter} onChange={setNewsletter} label="Weekly agenda by email" />
              <Switch checked={beginner} onChange={setBeginner} label="Highlight beginner-friendly events" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => setStep('done')}>Finish</Button>
              <Button variant="ghost" onClick={() => setStep('done')}>
                Skip for now
              </Button>
            </div>
          </div>
        )}

        {step === 'done' && (
          <Result
            status="success"
            title="Welcome to Lisbon Dance"
            titleAs="h3"
            subtitle={
              styles.length > 0
                ? `Your agenda now starts with ${styles.join(', ')} events.`
                : 'Your agenda shows every style. Pick favourites any time in your profile.'
            }
            extra={
              <Button variant="secondary" onClick={restart}>
                Start over
              </Button>
            }
          />
        )}
      </section>
    </div>
  )
}

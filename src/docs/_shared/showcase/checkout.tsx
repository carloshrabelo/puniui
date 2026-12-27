// Showcase sample: booking a dance class in four steps, with validation, an order summary and a confirmation.
import { type FormEvent, useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { Checkbox } from '../../../components/ui/checkbox'
import { DatePicker } from '../../../components/ui/date'
import { Divider } from '../../../components/ui/divider'
import { PhoneField } from '../../../components/ui/phone-field'
import { RadioGroup } from '../../../components/ui/radio-group'
import { Result } from '../../../components/ui/result'
import { Stepper } from '../../../components/ui/stepper'
import { Tag } from '../../../components/ui/tag'
import { TextField } from '../../../components/ui/text-field'
import { TimeField } from '../../../components/ui/time-field'
import { notify, Toaster } from '../../../components/ui/toaster'
import type { IsoTime } from '../../../lib/dates'

type ClassId = 'salsa' | 'bachata' | 'kizomba'
type TicketId = 'single' | 'pass' | 'month'
type PaymentId = 'card' | 'mbway' | 'door'

const CLASSES: Record<ClassId, { name: string; teacher: string; weekday: number; weekdayName: string }> = {
  salsa: { name: 'Salsa for beginners', teacher: 'Rui Costa', weekday: 2, weekdayName: 'Tuesdays' },
  bachata: { name: 'Bachata sensual, improvers', teacher: 'Inês Rocha', weekday: 4, weekdayName: 'Thursdays' },
  kizomba: { name: 'Kizomba, open level', teacher: 'Marta Silva', weekday: 6, weekdayName: 'Saturdays' },
}

const TICKETS: Record<TicketId, { name: string; price: number; note: string }> = {
  single: { name: 'Single class', price: 12, note: 'one class' },
  pass: { name: '4-class pass', price: 40, note: 'valid 6 weeks' },
  month: { name: 'Monthly unlimited', price: 70, note: 'all levels' },
}

const PAYMENTS: Record<PaymentId, string> = { card: 'Card', mbway: 'MB WAY', door: 'Pay at the door' }

const STEPS = [{ label: 'Class' }, { label: 'Your details' }, { label: 'Payment' }, { label: 'Done' }]

const TIMES: Record<ClassId, readonly IsoTime[]> = {
  salsa: ['19:00', '20:30'],
  bachata: ['19:30', '21:00'],
  kizomba: ['16:00', '18:00'],
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const weekdayOf = (iso: string) => new Date(`${iso}T12:00:00`).getDay()
const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

type Errors = Partial<Record<'date' | 'time' | 'name' | 'email' | 'phone' | 'card' | 'expiry' | 'cvc' | 'terms', string>>

/** Book a class: pick it and a ticket, fill in your details, pay, and get a confirmation and a notification. */
export function BookingCheckout() {
  const [step, setStep] = useState(0)
  const [classId, setClassId] = useState<ClassId>('salsa')
  const [ticket, setTicket] = useState<TicketId>('single')
  const [date, setDate] = useState('')
  const [time, setTime] = useState<IsoTime | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [payment, setPayment] = useState<PaymentId>('card')
  const [card, setCard] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvc, setCvc] = useState('')
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<Errors>({})

  const chosen = CLASSES[classId]
  const price = TICKETS[ticket].price
  const fee = payment === 'card' ? 0.5 : 0

  const validate = (index: number): Errors => {
    const next: Errors = {}
    if (index === 0) {
      if (!date) next.date = 'Pick the date of your first class.'
      else if (weekdayOf(date) !== chosen.weekday) next.date = `This class is on ${chosen.weekdayName}. Pick one of those days.`
      if (!time) next.time = 'Pick a time.'
      else if (!TIMES[classId].includes(time)) next.time = `Classes start at ${TIMES[classId].join(' or ')}.`
    }
    if (index === 1) {
      if (name.trim().length < 2) next.name = 'Enter your name.'
      if (!emailPattern.test(email)) next.email = 'Enter an email like ana@example.com.'
      if (phone.replace(/\D/g, '').length < 9) next.phone = 'Enter a phone number we can text on the day.'
    }
    if (index === 2) {
      if (payment === 'card') {
        if (card.replace(/\D/g, '').length !== 16) next.card = 'Enter the 16 digits of the card.'
        if (!/^(0[1-9]|1[0-2])\/\d\d$/.test(expiry)) next.expiry = 'Use MM/YY.'
        if (cvc.replace(/\D/g, '').length !== 3) next.cvc = 'Enter the 3 digits on the back.'
      }
      if (!terms) next.terms = 'Accept the booking terms to continue.'
    }
    return next
  }

  const next = (event: FormEvent) => {
    event.preventDefault()
    const form = event.currentTarget as HTMLFormElement
    const found = validate(step)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      // Move to the first field with an error, so keyboard and screen-reader users land on it.
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    if (step === 2) {
      notify({
        title: 'Booking confirmed',
        description: `${chosen.name}, ${formatDate(date)} at ${time}. A receipt is on its way to ${email}.`,
        color: 'success',
      })
    }
    setStep(step + 1)
  }

  const restart = () => {
    setStep(0)
    setDate('')
    setTime(null)
    setTerms(false)
    setCard('')
    setExpiry('')
    setCvc('')
    setErrors({})
  }

  const summary = (
    <Card as="section" aria-label="Order summary" className="flex flex-col gap-3 self-start p-5">
      <h3 className="m-0 font-display text-lg font-bold">Your booking</h3>
      <div>
        <p className="m-0 font-bold">{chosen.name}</p>
        <p className="m-0 text-sm text-muted-foreground">
          with {chosen.teacher}, {chosen.weekdayName}
        </p>
      </div>
      <p className="m-0 text-sm">{date ? `${formatDate(date)}${time ? ` at ${time}` : ''}` : 'Date not picked yet'}</p>
      <p className="m-0 text-sm text-muted-foreground">Pas de Deux studio, Rua de Arroios 52, Lisbon</p>
      <Divider />
      <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
        <dt>{TICKETS[ticket].name}</dt>
        <dd className="m-0 text-right tabular-nums">€{price.toFixed(2)}</dd>
        <dt>Card fee</dt>
        <dd className="m-0 text-right tabular-nums">€{fee.toFixed(2)}</dd>
        <dt className="pt-2 font-bold">Total</dt>
        <dd className="m-0 pt-2 text-right text-lg font-bold tabular-nums">€{(price + fee).toFixed(2)}</dd>
      </dl>
    </Card>
  )

  return (
    <div className="rounded-3xl bg-muted p-3 font-sans text-foreground sm:p-6">
      <Toaster />
      <div className="mx-auto flex max-w-5xl flex-col gap-6 rounded-2xl border-2 border-b-4 border-border bg-background p-4 sm:p-6">
        <div className="flex flex-col gap-1">
          <h2 className="m-0 font-display text-2xl font-bold">Book a class</h2>
          <p className="m-0 text-sm text-muted-foreground">Pas de Deux studio · Arroios, Lisbon</p>
        </div>
        <Stepper steps={STEPS} activeStep={step} label="Booking steps" />

        {step === 3 ? (
          <Result
            status="success"
            title="You're booked!"
            subtitle={`See you ${formatDate(date)} at ${time}. Bring comfortable shoes with a smooth sole.`}
            titleAs="h3"
            extra={
              <Button variant="secondary" onClick={restart}>
                Book another class
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <form noValidate onSubmit={next} className="flex min-w-0 flex-col gap-5" aria-label={STEPS[step].label}>
              {step === 0 && (
                <>
                  <RadioGroup
                    label="Class"
                    value={classId}
                    onChange={(value) => {
                      setClassId(value)
                      setTime(null)
                    }}
                    options={(Object.keys(CLASSES) as ClassId[]).map((id) => ({
                      value: id,
                      label: (
                        <span className="flex flex-col">
                          <span className="font-bold">{CLASSES[id].name}</span>
                          <span className="text-sm text-muted-foreground">
                            {CLASSES[id].teacher} · {CLASSES[id].weekdayName}, {TIMES[id].join(' or ')}
                          </span>
                        </span>
                      ),
                    }))}
                  />
                  <RadioGroup
                    label="Ticket"
                    value={ticket}
                    onChange={setTicket}
                    options={(Object.keys(TICKETS) as TicketId[]).map((id) => ({
                      value: id,
                      label: (
                        <span className="flex flex-wrap items-center gap-2">
                          {TICKETS[id].name}
                          <Tag
                            size="small"
                            value={`€${TICKETS[id].price}`}
                            label={TICKETS[id].note}
                            color={id === ticket ? 'primary' : 'neutral'}
                          />
                        </span>
                      ),
                    }))}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <DatePicker
                      label="First class"
                      value={date || null}
                      onChange={(value) => setDate(value)}
                      disablePast
                      disableWeekdays={[0, 1, 2, 3, 4, 5, 6].filter((weekday) => weekday !== chosen.weekday)}
                      error={!!errors.date}
                      helperText={errors.date ?? `${chosen.weekdayName} only.`}
                      fullWidth
                    />
                    <TimeField
                      label="Time"
                      value={time}
                      onChange={setTime}
                      minuteStep={30}
                      placeholder={TIMES[classId][0]}
                      error={!!errors.time}
                      helperText={errors.time ?? `Starts at ${TIMES[classId].join(' or ')}.`}
                      fullWidth
                    />
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <TextField
                    label="Full name"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    error={!!errors.name}
                    helperText={errors.name}
                    required
                    fullWidth
                  />
                  <TextField
                    label="Email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    error={!!errors.email}
                    helperText={errors.email ?? 'We send the receipt here.'}
                    required
                    fullWidth
                  />
                  <PhoneField
                    label="Phone"
                    defaultCountry="PT"
                    value={phone}
                    onChange={(value) => setPhone(value)}
                    error={!!errors.phone}
                    helperText={errors.phone ?? 'Only to tell you if a class is cancelled.'}
                    required
                    fullWidth
                  />
                </>
              )}

              {step === 2 && (
                <>
                  <RadioGroup
                    label="Payment"
                    value={payment}
                    onChange={setPayment}
                    options={(Object.keys(PAYMENTS) as PaymentId[]).map((id) => ({ value: id, label: PAYMENTS[id] }))}
                    row
                  />
                  {payment === 'card' && (
                    <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
                      <TextField
                        label="Card number"
                        inputMode="numeric"
                        autoComplete="cc-number"
                        mask="9999 9999 9999 9999"
                        value={card}
                        onChange={(event) => setCard(event.target.value)}
                        error={!!errors.card}
                        helperText={errors.card ?? 'Try 4242 4242 4242 4242.'}
                        fullWidth
                      />
                      <TextField
                        label="Expiry"
                        placeholder="MM/YY"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        mask="99/99"
                        value={expiry}
                        onChange={(event) => setExpiry(event.target.value)}
                        error={!!errors.expiry}
                        helperText={errors.expiry}
                        fullWidth
                      />
                      <TextField
                        label="CVC"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        mask="999"
                        value={cvc}
                        onChange={(event) => setCvc(event.target.value)}
                        error={!!errors.cvc}
                        helperText={errors.cvc}
                        fullWidth
                      />
                    </div>
                  )}
                  {payment === 'mbway' && (
                    <p className="m-0 text-sm text-muted-foreground">
                      We send a payment request to {phone || 'your phone'} when you confirm.
                    </p>
                  )}
                  {payment === 'door' && (
                    <p className="m-0 text-sm text-muted-foreground">Pay in cash or by card at the studio, 15 minutes before the class.</p>
                  )}
                  <div className="flex flex-col gap-1">
                    <Checkbox
                      label="I accept the booking terms: free cancellation up to 24 hours before the class."
                      checked={terms}
                      onChange={setTerms}
                      aria-invalid={!!errors.terms}
                      aria-describedby={errors.terms ? 'checkout-terms-error' : undefined}
                    />
                    {errors.terms && (
                      <p id="checkout-terms-error" className="m-0 text-sm text-destructive-ink">
                        {errors.terms}
                      </p>
                    )}
                  </div>
                </>
              )}

              <div className="flex flex-wrap gap-3">
                {step > 0 && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setErrors({})
                      setStep(step - 1)
                    }}
                  >
                    Back
                  </Button>
                )}
                <Button type="submit">{step === 2 ? `Pay €${(price + fee).toFixed(2)}` : 'Continue'}</Button>
              </div>
            </form>
            {summary}
          </div>
        )}
      </div>
    </div>
  )
}

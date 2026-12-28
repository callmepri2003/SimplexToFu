import { Fragment, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PHONE, PHONE_DISPLAY, TEXT_PHONE_DISPLAY } from '../data/content'
import { trackEvent } from '../hooks/useAnalytics'
import { getAttribution } from '../utils/attribution'
import { buildEnquiry, bookSlot } from '../utils/enquiries'
import { buildDeskEnquiry, leadReceived, sendToDesk } from '../utils/desk'
import { textUrl, trackText, trackPhone } from '../utils/contact'
import { bookableDays, slotLabel } from '../utils/slots'
import { GROUNDWORK_FLOW } from './bookingFlows'
import { ArrowRight, Message } from './icons'

// Slots already booked, from the Apps Script (integrations/enquiries-sheet, doGet). Best-effort:
// if it is not configured or fails, every slot shows and the calendar event is still created on
// submit, so the worst case is a clash Pri sees in his calendar and rings about.
async function fetchTakenSlots() {
  const url = import.meta.env.VITE_BOOKINGS_URL
  if (!url) return []
  try {
    const res = await fetch(url, { method: 'GET' })
    const data = await res.json()
    return Array.isArray(data?.taken) ? data.taken : []
  } catch {
    return []
  }
}

// One question at a time, lowest commitment first (the child's year is a tap), the calendar
// last. The parent picks her own day and time: nothing is confirmed by phone or text afterwards.
// That order and those words are /groundwork's `flow` (bookingFlows.js); another page passes its own
// and shares the rest: the calendar, the taken-slot checks and the places a booking is sent.
// The booking lands in four places: Formspree (email + archive), Simplex Desk, and, via the Apps
// Script hand-off, the Enquiries tab (channel attribution, Trial Date) and Pri's Google Calendar.
export default function GroundworkBooking({ location = 'groundwork', flow = GROUNDWORK_FLOW }) {
  const COPY = flow.copy
  const STEPS = flow.steps.length
  const OFFER = flow.offer
  const calendarStep = flow.steps.findIndex((st) => st.blocks.includes('calendar')) + 1
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ year: '', child: '', parent: '', phone: '', email: '', where: 'home', address: '' })
  const [days, setDays] = useState(() => bookableDays())
  const [dayKey, setDayKey] = useState(null)
  const [slot, setSlot] = useState(null)
  const [gotcha, setGotcha] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const started = useRef(false)
  const B = COPY.book

  // Grey out what is already booked, once the parent reaches the calendar.
  useEffect(() => {
    if (step !== calendarStep) return
    let live = true
    fetchTakenSlots().then((taken) => { if (live && taken.length) setDays(bookableDays({ taken })) })
    return () => { live = false }
  }, [step, calendarStep])

  const markStarted = () => {
    if (started.current) return
    started.current = true
    trackEvent('form_started', { location })
  }
  const set = (field, value) => {
    markStarted()
    setForm((f) => ({ ...f, [field]: value }))
  }
  const go = (n) => {
    setError(null)
    setStep(n)
    trackEvent('form_step', { location, step: n })
  }
  const next = (e) => {
    e.preventDefault()
    go(Math.min(step + 1, STEPS))
  }
  const back = () => go(Math.max(step - 1, 1))

  const day = days.find((d) => d.key === dayKey) || days.find((d) => d.open > 0) || days[0]
  const chosen = slot && day ? slotLabel(day, slot) : ''

  // The slot went to someone else between drawing the calendar and submitting: say so, redraw, let her pick again.
  const slotGone = (taken) => {
    setDays(bookableDays({ taken }))
    setSlot(null)
    setError(B.slotTaken)
    setSubmitting(false)
    setStep(calendarStep)
    trackEvent('slot_taken', { location })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!slot) return
    setSubmitting(true)
    setError(null)
    const place = flow.places[form.where]
    const atHome = form.where === 'home'
    const where = place.label
    // A street address only when the tutor goes to them; a place with no street (online) says so instead.
    const address = atHome ? form.address : place.address || ''
    const concern = `${OFFER.name} · ${chosen} · ${where}${atHome && form.address ? ` (${form.address})` : ''}`
    try {
      const attribution = getAttribution()

      // 1. Re-check the calendar right before booking: catches a slot taken while she was typing.
      const taken = await fetchTakenSlots()
      if (taken.some((t) => new Date(t).getTime() === new Date(slot.start).getTime())) return slotGone(taken)

      // 2. Take the slot. The script checks again inside its lock, so a tie is refused, not doubled.
      if (!gotcha) {
        const booked = await bookSlot({
          ...buildEnquiry({ form: { name: `${form.parent} (${form.child})`, phone: form.phone, yearLevel: form.year }, concern, location, attribution }),
          slotStart: slot.start,
          slotLabel: chosen,
          where,
          address,
          child: form.child,
          email: form.email,
        })
        if (booked && !booked.ok && booked.error === 'slot_taken') return slotGone([...taken, slot.start])
      }

      // 3. Desk, as a new enquiry carrying the time she picked.
      const desk = gotcha
        ? Promise.resolve(false)
        : sendToDesk(buildDeskEnquiry({
          form: 'groundwork', name: form.parent, phone: form.phone, email: form.email, year: form.year, location, attribution,
          ...(flow.deskConcern ? { concern: flow.deskConcern({ where, attribution }) } : {}),
          booking: { child: form.child, slotStart: slot.start, where: place.desk, address },
        }))

      // 4. The email + archive copy, as every other form on the site.
      const formspree = fetch(import.meta.env.VITE_FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: form.parent,
          child: form.child,
          phone: form.phone,
          email: form.email,
          yearLevel: form.year,
          where,
          address,
          slot_start: slot.start,
          slot_label: chosen,
          offer: OFFER.id,
          form_location: location,
          ...attribution,
          _gotcha: gotcha,
          _subject: `${OFFER.subject} — ${chosen} · ${form.parent} for ${form.child} (${form.year}) · ${where}`,
        }),
      })
      if (!(await leadReceived(formspree, desk))) throw new Error('Submission failed')
      flow.track({ location, year_level: form.year, offer: OFFER.id, channel: attribution.channel, channel_detail: attribution.channel_detail })
      navigate('/thank-you', { state: { offer: OFFER.id, child: form.child, where: form.where, address: form.address, slot: chosen } })
    } catch {
      trackEvent('form_error', { location })
      setError(B.error)
      setSubmitting(false)
    }
  }

  const childName = form.child.trim() || 'your child'
  const pct = Math.round((step / STEPS) * 100)
  const current = flow.steps[step - 1]
  const last = step === STEPS
  const W = B.steps.when
  // A screen can be left once its taps are made (typed fields are checked by the browser).
  const ready = current.blocks.every((b) => (b === 'year' ? form.year : b === 'calendar' ? slot : true))

  const blocks = {
    year: () => (
      <>
        <h3 className="gw-q">{B.steps.year.q}</h3>
        <div className="gw-chips" role="group" aria-label={B.steps.year.q}>
          {COPY.years.map((y) => (
            <button key={y} type="button" className={`gw-chip${form.year === y ? ' on' : ''}`} aria-pressed={form.year === y} onClick={() => set('year', y)} data-cy={`gw-year-${y.replace(' ', '-').toLowerCase()}`}>{y}</button>
          ))}
        </div>
      </>
    ),
    child: (first) => (
      <>
        <h3 className="gw-q">{B.steps.child.q}</h3>
        <p className="gw-note">{B.steps.child.note}</p>
        <div className="field">
          <label htmlFor="gw-child">{B.steps.child.label}</label>
          <input id="gw-child" type="text" autoComplete="off" value={form.child} onChange={(e) => set('child', e.target.value)} required autoFocus={first} data-cy="gw-child" />
        </div>
      </>
    ),
    parent: (first) => (
      <>
        <h3 className="gw-q">{B.steps.parent.q}</h3>
        <div className="field">
          <label htmlFor="gw-parent">{B.steps.parent.label}</label>
          <input id="gw-parent" type="text" autoComplete="given-name" value={form.parent} onChange={(e) => set('parent', e.target.value)} required autoFocus={first} data-cy="gw-parent" />
        </div>
      </>
    ),
    contact: (first) => (
      <>
        {B.steps.contact.q && <h3 className="gw-q">{B.steps.contact.q}</h3>}
        <div className="field">
          <label htmlFor="gw-phone">{B.steps.contact.phone}</label>
          <input id="gw-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="04xx xxx xxx" minLength={8} value={form.phone} onChange={(e) => set('phone', e.target.value)} required autoFocus={first} aria-describedby={B.steps.contact.note ? 'gw-phone-note' : undefined} data-cy="gw-phone" />
          {B.steps.contact.note && <p className="gw-field-note" id="gw-phone-note">{B.steps.contact.note}</p>}
        </div>
        {flow.askEmail && (
          <div className="field">
            <label htmlFor="gw-email">{B.steps.contact.email} <span className="optional">{B.steps.contact.optional}</span></label>
            <input id="gw-email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => set('email', e.target.value)} data-cy="gw-email" />
          </div>
        )}
      </>
    ),
    where: () => (
      <>
        <h3 className="gw-q">{W.q}</h3>
        <div className={`gw-where gw-where-${Object.keys(flow.places).length}`} role="group" aria-label={W.q}>
          {Object.keys(flow.places).map((id) => (
            <button key={id} type="button" className={`gw-opt${form.where === id ? ' on' : ''}`} aria-pressed={form.where === id} onClick={() => set('where', id)} data-cy={`gw-where-${id}`}>
              <strong>{W[id].title}</strong><small>{W[id].note}</small>
            </button>
          ))}
        </div>
        {form.where === 'home' ? (
          <div className="field">
            <label htmlFor="gw-address">{W.address.label}</label>
            <input id="gw-address" type="text" autoComplete="street-address" placeholder={W.address.placeholder} value={form.address} onChange={(e) => set('address', e.target.value)} required data-cy="gw-address" />
          </div>
        ) : (
          <div className="gw-centre" data-cy={`gw-${form.where}-address`}>
            <strong>{W[`${form.where}Card`].title}</strong>
            <span>{W[`${form.where}Card`].note}</span>
          </div>
        )}
      </>
    ),
    calendar: (first) => (
      <>
        <h3 className={`gw-q${first ? '' : ' gw-q-sm'}`}>{W.dayQ}</h3>
        <div className="gw-days" role="group" aria-label={W.dayQ} data-cy="gw-days">
          {days.map((d) => (
            <button
              key={d.key}
              type="button"
              className={`gw-day${d.key === day?.key ? ' on' : ''}${d.open === 0 ? ' full' : ''}`}
              aria-pressed={d.key === day?.key}
              disabled={d.open === 0}
              onClick={() => { markStarted(); setDayKey(d.key); setSlot(null) }}
              data-cy={`gw-day-${d.key}`}
            >
              <small>{d.weekday}</small><strong>{d.dayNum}</strong><small>{d.month}</small>
            </button>
          ))}
        </div>

        {day && (
          <>
            <h3 className="gw-q gw-q-sm">{W.timeQ(childName, day.label)}</h3>
            <div className="gw-chips gw-times" role="group" aria-label={W.timeQ(childName, day.label)}>
              {day.slots.map((s) => (
                <button
                  key={s.start}
                  type="button"
                  className={`gw-chip${slot?.start === s.start ? ' on' : ''}${s.taken ? ' taken' : ''}`}
                  aria-pressed={slot?.start === s.start}
                  disabled={s.taken}
                  onClick={() => { markStarted(); setSlot(s) }}
                  data-cy="gw-time"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </>
        )}
        <p className="gw-note">{W.timeNote}</p>
      </>
    ),
  }

  return (
    <div className="gw-book-card" data-cy="groundwork-booking">
      <div className="gw-progress" aria-hidden="true">
        <div className="gw-progress-label"><span>Step {step} of {STEPS}</span><span>{B.notes[step]}</span></div>
        <div className="gw-progress-bar"><div className="gw-progress-fill" style={{ width: `${pct}%` }} /></div>
      </div>
      <p className="sr-only" aria-live="polite">Step {step} of {STEPS}</p>

      <form className="gw-step" key={current.id} onSubmit={last ? handleSubmit : next} data-cy={`gw-step-${current.id}`}>
        {current.blocks.map((b, i) => <Fragment key={b}>{blocks[b](i === 0)}</Fragment>)}

        {/* Honeypot: hidden from people, irresistible to spam bots. */}
        {last && <input type="text" name="_gotcha" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={gotcha} onChange={(e) => setGotcha(e.target.value)} />}

        {error && <p className="form-error" role="alert" data-cy="form-error">{error}</p>}

        <div className={`gw-nav${last ? ' gw-nav-last' : ''}`}>
          {step > 1 ? <button type="button" className="gw-back" onClick={back}>← {B.back}</button> : <span />}
          {last ? (
            <button type="submit" className="btn btn-primary" disabled={submitting || !slot} data-cy="gw-submit">
              {submitting ? B.submitting : chosen ? B.submitFor(chosen) : B.submit} {!submitting && <ArrowRight />}
            </button>
          ) : (
            <button type="submit" className="btn btn-primary" disabled={!ready} data-cy="gw-next">{B.next} <ArrowRight /></button>
          )}
        </div>
      </form>

      <p className="gw-foot">
        {B.foot}
        {flow.footContact && (
          <>
            {' '}
            <a href={textUrl(COPY.textMessage)} onClick={() => trackText(`form-${location}`)} data-cy="form-text">
              <Message /> {TEXT_PHONE_DISPLAY}
            </a>
            {' '}or call <a href={`tel:${PHONE}`} onClick={() => trackPhone(`form-${location}`)}>{PHONE_DISPLAY}</a>.
          </>
        )}
      </p>
    </div>
  )
}

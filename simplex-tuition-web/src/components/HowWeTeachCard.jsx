import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { HOW_WE_TEACH } from '../data/howWeTeachCopy'
import { PHONE, PHONE_DISPLAY } from '../data/content'
import { trackEvent, trackLead } from '../hooks/useAnalytics'
import { getAttribution } from '../utils/attribution'
import { buildEnquiry, sendToEnquiriesSheet } from '../utils/enquiries'
import { buildLandingEnquiry, buildStepNote, leadReceived, newVisitId, questionsVersion, sendStep, sendToDesk } from '../utils/desk'
import { ArrowRight, Check } from './icons'

const S = HOW_WE_TEACH.steps
const F = HOW_WE_TEACH.form
const Q = F.question

// The three screens, in order. Each is one step in Desk's Analytics: the four steps (answered by
// tapping the button), the year, the name and number.
const SCREENS = [
  { id: 'steps', q: S.deskText },
  { id: Q.id, q: Q.q },
  { id: 'contact', q: F.contact.q },
]
const VERSION = questionsVersion(SCREENS)
const HASHES = ['steps', 'year', 'call']
const STORE = 'hwt'

// The screen is read from the address, and the year and the visit's id from the tab's own storage,
// so all three outlive a reload. React is told when either changes.
const screenFromHash = () => Math.max(0, HASHES.indexOf(window.location.hash.slice(1)))
const onHash = (changed) => {
  window.addEventListener('hashchange', changed)
  return () => window.removeEventListener('hashchange', changed)
}
const stored = () => {
  try {
    return JSON.parse(window.sessionStorage.getItem(STORE)) || {}
  } catch {
    return {}
  }
}
let memory = {} // private mode: no storage, so the tab's memory holds them and a reload starts again
const watchers = new Set()
const kept = () => ({ ...memory, ...stored() })
const keep = (value) => {
  memory = { ...kept(), ...value }
  try {
    window.sessionStorage.setItem(STORE, JSON.stringify(memory))
  } catch { /* see `memory` */ }
  watchers.forEach((changed) => changed())
}
const onKept = (changed) => {
  watchers.add(changed)
  return () => watchers.delete(changed)
}
const keptYear = () => kept().year || ''
const keptDone = () => kept().done || ''
const visitId = () => {
  if (!kept().visit) keep({ visit: newVisitId() })
  return kept().visit
}

// One card, one thing at a time. The first screen is the four steps the ad promised and is in the
// page's own HTML, so it is there the moment the page loads. Its button is a plain link (#year):
// a tap before the page's code has arrived is still kept, and the screen changes when it does.
//
// The screen lives in the address (#year, #call), so the phone's Back button goes one screen
// back, never out to Facebook with everything lost. The year and the visit's id are kept for the
// tab (sessionStorage), so a reload carries on, and Desk does not count the visit twice.
//
// Where a finished form goes is the same as /next-year-maths: Formspree (the backup), Desk, the
// Enquiries sheet, and only once it has arrived do GA4 and Meta hear of a Lead.
export default function HowWeTeachCard({ location = 'how-we-teach' }) {
  // Before the page's code has run (the prerendered HTML), it is the first screen with no year.
  const screen = useSyncExternalStore(onHash, screenFromHash, () => 0)
  const year = useSyncExternalStore(onKept, keptYear, () => '')
  // The first name of a parent whose form has arrived. Kept for the tab, so a reload shows the
  // thanks again and never an empty form she might send twice.
  const done = useSyncExternalStore(onKept, keptDone, () => '')
  const [contact, setContact] = useState({ name: '', phone: '' })
  const [gotcha, setGotcha] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const noted = useRef(new Set())
  const card = useRef(null)
  const moved = useRef(false)

  // Counted once per screen and event for this visit, however often Back shows it again.
  const note = (n, event) => {
    const key = `${n}:${event}`
    if (noted.current.has(key)) return
    noted.current.add(key)
    const s = SCREENS[n - 1]
    const ad = new URLSearchParams(window.location.search).get('utm_content') || ''
    sendStep(buildStepNote({ visit: visitId(), version: VERSION, step: n, steps: SCREENS.length, event, question: s.id, questionText: s.q, ad }))
  }

  // The name and number are never asked before the year: a link or reload straight to #call
  // without one shows the year first.
  const shown = screen === 2 && !year ? 1 : screen

  useEffect(() => {
    if (!done) {
      note(shown + 1, 'view')
      // Past the first screen means its button was tapped, even if that was before the code loaded.
      if (shown > 0) note(1, 'answer')
    }
    if (shown === 0 && !done && !moved.current) return
    moved.current = true
    const top = card.current?.getBoundingClientRect().top ?? 0
    if (top < 0 || top > window.innerHeight / 3) card.current?.scrollIntoView({ block: 'start' })
    card.current?.querySelector('[data-heading]')?.focus({ preventScroll: true })
  }, [shown, done])

  const choose = (option) => {
    trackEvent('form_started', { location })
    note(2, 'answer')
    keep({ year: option.id })
    trackEvent('form_step', { location, step: 3 })
    window.location.assign(`#${HASHES[2]}`)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError(null)
    if (!gotcha) note(3, 'answer')

    const answer = Q.options.find((o) => o.id === year)?.label ?? ''
    try {
      const attribution = getAttribution()
      // Bots fill the hidden field; Formspree discards those, so Desk is not sent them either.
      const desk = gotcha
        ? Promise.resolve(false)
        : sendToDesk(buildLandingEnquiry({ formName: F.deskName, name: contact.name, phone: contact.phone, questions: [{ question: Q.q, answer }], location, attribution, visit: visitId() }))
      const formspree = fetch(import.meta.env.VITE_FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: contact.name,
          phone: contact.phone,
          [Q.q]: answer,
          offer: 'how-we-teach',
          form_location: location,
          ...attribution,
          _gotcha: gotcha,
          _subject: `${F.subject} — ${contact.name} · ${answer} · ${attribution.channel_detail}`,
        }),
      })
      if (!(await leadReceived(formspree, desk))) throw new Error('Submission failed')
      if (!gotcha) sendToEnquiriesSheet(buildEnquiry({ form: { name: contact.name, phone: contact.phone, yearLevel: answer }, concern: '', location, attribution }))
      trackLead({ location, offer: 'how-we-teach', channel: attribution.channel, channel_detail: attribution.channel_detail })
      keep({ done: contact.name.trim().split(/\s+/)[0] || 'there' })
    } catch {
      trackEvent('form_error', { location })
      setError(F.error(PHONE_DISPLAY))
      setSubmitting(false)
    }
  }

  // The keyboard must not hide the field she is typing in, or the button under it.
  const intoView = (e) => {
    const field = e.currentTarget
    setTimeout(() => field.scrollIntoView({ block: 'center', behavior: 'smooth' }), 250)
  }

  if (done) {
    return (
      <div className="gw-book-card hwt-card ny-done" data-cy="hwt-done" role="status" ref={card}>
        <span className="ny-done-tick" aria-hidden="true"><Check /></span>
        <h2 className="gw-q" data-heading tabIndex={-1}>{F.done.h(done)}</h2>
        <p>{F.done.body}</p>
        <p>{F.done.save} <a className="hwt-tel" href={`tel:${PHONE}`}>{PHONE_DISPLAY}</a></p>
      </div>
    )
  }

  return (
    <div className="gw-book-card hwt-card" data-cy="hwt-card" ref={card}>
      {shown === 0 && (
        <div className="gw-step hwt-first" data-cy="hwt-step-steps">
          <ol className="hwt-steps" data-cy="hwt-steps">
            {S.list.map((step, i) => (
              <li key={step.title} className="hwt-box">
                <h2 className="hwt-box-h"><span className="hwt-num" aria-hidden="true">{i + 1}</span><span>{step.title}</span></h2>
                <ul className="hwt-points">
                  {step.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </li>
            ))}
          </ol>
          <p className="hwt-offer" data-cy="hwt-offer">{S.offer}</p>
          {/* Stays at the bottom of the screen while she reads the steps, then rests in its place. */}
          <div className="hwt-ask">
            <a className="btn btn-primary btn-block hwt-start" href={`#${HASHES[1]}`} onClick={() => trackEvent('cta_clicked', { location })} data-cy="hwt-start">{S.cta} <ArrowRight /></a>
            <p className="hwt-next" data-cy="hwt-next">{S.next}</p>
          </div>
        </div>
      )}

      {shown === 1 && (
        <div className="gw-step" data-cy="hwt-step-year">
          <p className="hwt-where" aria-live="polite">{F.notes.year}</p>
          <h2 className="gw-q" data-heading tabIndex={-1}>{Q.q}</h2>
          <div className="ny-options" role="group" aria-label={Q.q}>
            {Q.options.map((o) => (
              <button key={o.id} type="button" className={`ny-option${year === o.id ? ' on' : ''}`} aria-pressed={year === o.id} onClick={() => choose(o)} data-cy={`hwt-year-${o.id}`}>
                <span>{o.label}</span>
                <ArrowRight />
              </button>
            ))}
          </div>
          <a className="gw-back hwt-back" href={`#${HASHES[0]}`}>← {F.back}</a>
        </div>
      )}

      {shown === 2 && (
        <form className="gw-step" onSubmit={submit} data-cy="hwt-step-contact">
          <p className="hwt-where" aria-live="polite">{F.notes.contact}</p>
          <h2 className="gw-q" data-heading tabIndex={-1}>{F.contact.q}</h2>
          <p className="gw-note">{F.contact.note}</p>
          <div className="field">
            <label htmlFor="hwt-name">{F.contact.name}</label>
            <input id="hwt-name" type="text" autoComplete="name" value={contact.name} onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))} onFocus={intoView} required data-cy="hwt-name" />
          </div>
          <div className="field">
            <label htmlFor="hwt-phone">{F.contact.phone}</label>
            <input id="hwt-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="04xx xxx xxx" minLength={8} value={contact.phone} onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))} onFocus={intoView} required data-cy="hwt-phone" />
          </div>
          <input type="text" name="_gotcha" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={gotcha} onChange={(e) => setGotcha(e.target.value)} />
          {error && <p className="form-error" role="alert" data-cy="hwt-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting} data-cy="hwt-submit">{submitting ? F.contact.sending : F.contact.submit} <ArrowRight /></button>
          <a className="gw-back hwt-back" href={`#${HASHES[1]}`}>← {F.back}</a>
        </form>
      )}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { NEXT_YEAR } from '../data/nextYearCopy'
import { PHONE_DISPLAY } from '../data/content'
import { trackEvent, trackLead } from '../hooks/useAnalytics'
import { getAttribution } from '../utils/attribution'
import { buildEnquiry, sendToEnquiriesSheet } from '../utils/enquiries'
import { buildLandingEnquiry, buildStepNote, leadReceived, newVisitId, questionsVersion, sendStep, sendToDesk } from '../utils/desk'
import { ArrowRight, Check } from './icons'

const F = NEXT_YEAR.form
const STEPS = F.questions.length + 1
const CONTACT = { id: 'contact', q: F.contact.q }
const VERSION = questionsVersion([...F.questions, CONTACT])

// Four taps, then name and number. A tap on an option moves straight on, so the first three
// screens ask nothing harder than "which one is you?".
//
// Where a finished form goes, as on the site's other forms: Formspree emails it (the backup),
// Simplex Desk gets it as an enquiry, the Enquiries sheet gets a row, and only once it has
// arrived do GA4 and Meta hear of a Lead. Desk is told each question as words, so the questions
// in nextYearCopy.js can change freely. Desk also counts each step shown and answered (counts
// only, never what was picked) for its Analytics.
export default function NextYearForm({ location = 'next-year' }) {
  const [step, setStep] = useState(1)
  const [answers, setAnswers] = useState({})
  const [contact, setContact] = useState({ name: '', phone: '' })
  const [gotcha, setGotcha] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [done, setDone] = useState(false)
  const started = useRef(false)
  const [visit] = useState(newVisitId)

  const note = (n, event) => {
    const q = F.questions[n - 1] ?? CONTACT
    const ad = new URLSearchParams(window.location.search).get('utm_content') || ''
    sendStep(buildStepNote({ visit, version: VERSION, step: n, steps: STEPS, event, question: q.id, questionText: q.q, ad }))
  }

  // Each step, the first included, is counted when it is shown. Desk keeps one per step, so a
  // step seen again after Back is not counted twice.
  useEffect(() => {
    if (!done) note(step, 'view')
  }, [step, done]) // eslint-disable-line react-hooks/exhaustive-deps -- once per step shown, not per render

  const go = (n) => {
    setStep(n)
    trackEvent('form_step', { location, step: n })
  }
  const choose = (question, option) => {
    if (!started.current) {
      started.current = true
      trackEvent('form_started', { location })
    }
    note(step, 'answer')
    setAnswers((a) => ({ ...a, [question.id]: option.id }))
    go(step + 1)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError(null)
    if (!gotcha) note(STEPS, 'answer')

    const asked = F.questions.map((q) => ({ question: q.q, answer: q.options.find((o) => o.id === answers[q.id])?.label ?? '' }))
    const summary = asked.map((a) => a.answer).filter(Boolean).join(' · ')
    try {
      const attribution = getAttribution()
      // Bots fill the hidden field; Formspree discards those, so Desk is not sent them either.
      const desk = gotcha
        ? Promise.resolve(false)
        : sendToDesk(buildLandingEnquiry({ formName: F.deskName, name: contact.name, phone: contact.phone, questions: asked, location, attribution, visit }))
      const formspree = fetch(import.meta.env.VITE_FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: contact.name,
          phone: contact.phone,
          ...Object.fromEntries(asked.map((a) => [a.question, a.answer])),
          offer: 'next-year-maths',
          form_location: location,
          ...attribution,
          _gotcha: gotcha,
          _subject: `${F.subject} — ${contact.name} · ${summary} · ${attribution.channel_detail}`,
        }),
      })
      if (!(await leadReceived(formspree, desk))) throw new Error('Submission failed')
      if (!gotcha) sendToEnquiriesSheet(buildEnquiry({ form: { name: contact.name, phone: contact.phone, yearLevel: '' }, concern: summary, location, attribution }))
      trackLead({ location, offer: 'next-year-maths', channel: attribution.channel, channel_detail: attribution.channel_detail })
      setDone(true)
    } catch {
      trackEvent('form_error', { location })
      setError(F.error(PHONE_DISPLAY))
      setSubmitting(false)
    }
  }

  if (done) {
    const first = contact.name.trim().split(/\s+/)[0] || 'there'
    return (
      <div className="gw-book-card ny-card ny-done" data-cy="ny-done" role="status">
        <span className="ny-done-tick" aria-hidden="true"><Check /></span>
        <h2 className="gw-q">{F.done.h(first)}</h2>
        <p>{F.done.body}</p>
      </div>
    )
  }

  const question = F.questions[step - 1]
  const pct = Math.round((step / STEPS) * 100)

  return (
    <div className="gw-book-card ny-card" data-cy="ny-form">
      <div className="gw-progress" aria-hidden="true">
        <div className="gw-progress-label"><span>Step {step} of {STEPS}</span><span>{F.notes[step]}</span></div>
        <div className="gw-progress-bar"><div className="gw-progress-fill" style={{ width: `${pct}%` }} /></div>
      </div>
      <p className="sr-only" aria-live="polite">Step {step} of {STEPS}</p>

      {question ? (
        <div className="gw-step" key={question.id} data-cy={`ny-step-${question.id}`}>
          <h2 className="gw-q">{question.q}</h2>
          <div className="ny-options" role="group" aria-label={question.q}>
            {question.options.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`ny-option${answers[question.id] === o.id ? ' on' : ''}`}
                aria-pressed={answers[question.id] === o.id}
                onClick={() => choose(question, o)}
                data-cy={`ny-${question.id}-${o.id}`}
              >
                <span>{o.label}</span>
                <ArrowRight />
              </button>
            ))}
          </div>
          {step > 1 && <button type="button" className="gw-back ny-back" onClick={() => go(step - 1)}>← {F.back}</button>}
        </div>
      ) : (
        <form className="gw-step" onSubmit={submit} data-cy="ny-step-contact">
          <h2 className="gw-q">{F.contact.q}</h2>
          <p className="gw-note">{F.contact.note}</p>
          <div className="field">
            <label htmlFor="ny-name">{F.contact.name}</label>
            <input id="ny-name" type="text" autoComplete="name" value={contact.name} onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))} required autoFocus data-cy="ny-name" />
          </div>
          <div className="field">
            <label htmlFor="ny-phone">{F.contact.phone}</label>
            <input id="ny-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="04xx xxx xxx" minLength={8} value={contact.phone} onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))} required data-cy="ny-phone" />
          </div>
          <input type="text" name="_gotcha" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={gotcha} onChange={(e) => setGotcha(e.target.value)} />
          {error && <p className="form-error" role="alert" data-cy="ny-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting} data-cy="ny-submit">{submitting ? F.contact.sending : F.contact.submit} <ArrowRight /></button>
          <button type="button" className="gw-back ny-back" onClick={() => go(step - 1)}>← {F.back}</button>
        </form>
      )}
    </div>
  )
}

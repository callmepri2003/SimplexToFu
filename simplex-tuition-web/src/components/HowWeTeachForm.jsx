import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { HOW_WE_TEACH } from '../data/howWeTeachCopy'
import { PHONE, PHONE_DISPLAY } from '../data/content'
import { trackEvent, trackLead } from '../hooks/useAnalytics'
import { getAttribution } from '../utils/attribution'
import { EMAIL_FIELD_ID, hasStarted, keep, keptDone, note, onKept } from './howWeTeachSteps'
import { ArrowRight, Check } from './icons'

const A = HOW_WE_TEACH.ask

// One field: an email address, to be sent our prices. Every extra field costs replies.
//
// It goes to Formspree, which emails the team; a person then writes back (by hand, for now).
// Desk is not sent it: Desk's enquiries are people to phone, and there is no number here. Desk
// does get the counts (opened, started, sent). GA4 and Meta hear of a Lead once it has arrived,
// because this is the result the ad is run for (owner, 26 Dec 2026).
export default function HowWeTeachForm({ location = 'how-we-teach' }) {
  const done = useSyncExternalStore(onKept, keptDone, () => false)
  const [email, setEmail] = useState('')
  const [gotcha, setGotcha] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const thanks = useRef(null)
  const posting = useRef(false) // a second submit before the screen has redrawn must not send twice

  useEffect(() => {
    note(1, 'view')
  }, []) // once, when the page opens

  useEffect(() => {
    if (done) thanks.current?.focus({ preventScroll: true })
  }, [done])

  // She has started when the field is hers: tapped into, or reached from one of the page's buttons.
  const start = (e) => {
    if (!hasStarted()) trackEvent('form_started', { location })
    if (!HOW_WE_TEACH.vsl.src) note(1, 'answer')
    note(2, 'view')
    // The keyboard must not hide the field or the button under it.
    const field = e.currentTarget
    setTimeout(() => field.closest('form')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (posting.current) return
    posting.current = true
    setSending(true)
    setError(null)
    const attribution = getAttribution()
    let sent = false
    try {
      const res = await fetch(import.meta.env.VITE_FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email,
          offer: 'how-we-teach-info',
          wants: A.wants,
          form_location: location,
          ...attribution,
          _gotcha: gotcha,
          _subject: `${A.subject} — ${email} · ${attribution.channel_detail}`,
        }),
      })
      sent = res.ok
    } catch {
      sent = false
    }
    if (!sent) {
      trackEvent('form_error', { location })
      setError(A.error(PHONE_DISPLAY))
      setSending(false)
      posting.current = false
      return
    }
    // Bots fill the hidden field; Formspree discards those, so nothing is counted for them.
    if (!gotcha) {
      note(2, 'answer')
      trackLead({ location, offer: 'how-we-teach-info', channel: attribution.channel, channel_detail: attribution.channel_detail })
    }
    keep({ done: true })
  }

  if (done) {
    return (
      <div className="hwt-ask hwt-done" id="email" data-cy="hwt-done" role="status">
        <span className="ny-done-tick" aria-hidden="true"><Check /></span>
        <h2 tabIndex={-1} ref={thanks}>{A.done.h}</h2>
        <p>{A.done.body}</p>
        <p>{A.done.call} <a className="hwt-tel" href={`tel:${PHONE}`}>{PHONE_DISPLAY}</a>.</p>
      </div>
    )
  }

  return (
    <form className="hwt-ask" id="email" onSubmit={submit} data-cy="hwt-form">
      <h2>{A.h2}</h2>
      <p className="hwt-ask-body">{A.body}</p>
      <div className="field">
        <label htmlFor={EMAIL_FIELD_ID}>{A.label}</label>
        <input id={EMAIL_FIELD_ID} type="email" inputMode="email" autoComplete="email" placeholder={A.placeholder} value={email} onChange={(e) => setEmail(e.target.value)} onFocus={start} required data-cy="hwt-email" />
      </div>
      {/* Honeypot: hidden from people, irresistible to spam bots. */}
      <input type="text" name="_gotcha" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={gotcha} onChange={(e) => setGotcha(e.target.value)} />
      {error && <p className="form-error" role="alert" data-cy="hwt-error">{error}</p>}
      <button type="submit" className="btn btn-primary btn-block" disabled={sending} data-cy="hwt-submit">{sending ? A.sending : A.button} {!sending && <ArrowRight />}</button>
      <p className="hwt-ask-foot" data-cy="hwt-foot">{A.foot}</p>
      <p className="hwt-ask-trust">{A.trust}</p>
    </form>
  )
}

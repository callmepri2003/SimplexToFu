// Sends each website enquiry straight into Simplex Desk (the team's own system), where it becomes a
// new enquiry, or a note on the one the family already has open.
//
// Formspree still gets every form and is the backup. Desk is asked at the same moment, and the parent
// waits for its answer only if Formspree failed: a slow or frozen Desk never holds her up.
// Desk takes this only from simplextuition.com.au, so previews and tests cannot add to the real list.
// The maths map sign-up does not come here: it is an email address, not someone asking for a call.

export const DESK_URL = 'https://desk.simplextuition.com.au/api/v1/enquiries/website'
export const DESK_TIMEOUT_MS = 6000

const clip = (v, max = 200) => String(v ?? '').trim().slice(0, max)

// The fields and their lengths are Desk's rules: an unknown field or a longer answer is refused.
// `booking` is only for the Groundwork calendar: { child, slotStart, where: 'home' | 'centre', address }.
export function buildDeskEnquiry({ form, name, phone, email, year, concern, stuckOn, location, suburb, attribution, booking }) {
  return {
    form,
    name: clip(name, 120),
    phone: clip(phone, 40),
    email: clip(email),
    year: clip(year, 30),
    concern: clip(concern),
    stuckOn: clip(stuckOn),
    channel: clip(attribution.channel, 40),
    channelDetail: clip(attribution.channel_detail),
    firstChannelDetail: clip(attribution.first_channel_detail),
    page: clip(window.location.pathname),
    place: clip(location, 60),
    suburb: clip(suburb, 60),
    trap: '',
    ...(booking
      ? { child: clip(booking.child, 60), slotStart: booking.slotStart, where: booking.where, address: clip(booking.address) }
      : {}),
  }
}

// A landing page's own form (e.g. /next-year-maths). Desk knows nothing about its questions: each one
// travels as words, so the page can add, drop, reorder or reword them with no change to Desk.
// Desk's limits: a question's words ≤ 60 (longer is refused, so they are clipped), an answer ≤ 500,
// at most 20 questions, formName ≤ 60.
export function buildLandingEnquiry({ formName, name, phone, questions, location, attribution, visit }) {
  return {
    form: 'landing',
    formName: clip(formName, 60),
    name: clip(name, 120),
    phone: clip(phone, 40),
    questions: questions.slice(0, 20).map((q) => ({ question: clip(q.question, 60), answer: clip(q.answer, 500) })),
    channel: clip(attribution.channel, 40),
    channelDetail: clip(attribution.channel_detail),
    firstChannelDetail: clip(attribution.first_channel_detail),
    page: clip(window.location.pathname),
    place: clip(location, 60),
    trap: '',
    ...(visit ? { visit: clip(visit, 60) } : {}),
  }
}

// How far visitors get through a landing page's questions, for Desk's Analytics. Counts only:
// no answer, no name, no number. `visit` is a random id for this one page view, kept in memory only.
// Fire-and-forget: never awaited, never throws. Sent only from the live site (Desk takes nothing
// else), so local runs, previews and tests add nothing; and only for visits from an ad (see sendStep).
export const DESK_STEPS_URL = 'https://desk.simplextuition.com.au/api/v1/site/steps'

export function buildStepNote({ visit, version, step, steps, event, question, questionText, ad }) {
  return {
    page: clip(window.location.pathname),
    visit: clip(visit, 60),
    version: clip(version, 64),
    step,
    steps,
    event,
    question: clip(question, 60),
    questionText: clip(questionText),
    ...(ad ? { ad: clip(ad, 100) } : {}),
    trap: '',
  }
}

// A short code for one set of questions: it changes by itself when any step's id or words, their
// order or their number change, so Desk can keep each version's numbers apart. Never edit by hand.
// FNV-1a, run twice with different seeds for 16 hex characters: small, synchronous, deterministic.
export function questionsVersion(steps) {
  const text = JSON.stringify(steps.map((s) => [s.id, s.q]))
  const fnv = (seed) => {
    let h = seed
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i)
      h = Math.imul(h, 0x01000193) >>> 0
    }
    return h.toString(16).padStart(8, '0')
  }
  return fnv(0x811c9dc5) + fnv(0x01000193)
}

export const isLiveSite = (host = window.location.hostname) => /(^|\.)simplextuition\.com\.au$/.test(host)

// Automated visitors: Meta's ad reviewer, search engines, link previews, headless browsers. They
// open the page (Meta's even follows the ad's own link) and would be counted as visits.
const ROBOT = /bot|crawler|spider|preview|headless|facebookexternalhit|meta-externalagent/i
export const isRobot = (nav = navigator) => Boolean(nav?.webdriver) || ROBOT.test(nav?.userAgent ?? '')

// A visit is counted only when it arrived through an ad link (the note carries the ad's code,
// utm_content) and is not a robot. So our own visits, tests and strays add nothing to Desk's counts.
export function sendStep(note, host) {
  if (!isLiveSite(host)) return
  if (!note?.ad) return
  try {
    if (isRobot()) return
    const body = JSON.stringify(note)
    const queued = navigator.sendBeacon?.(DESK_STEPS_URL, new Blob([body], { type: 'text/plain;charset=utf-8' }))
    if (!queued) {
      fetch(DESK_STEPS_URL, { method: 'POST', credentials: 'omit', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body }).catch(() => {})
    }
  } catch {
    // Counting is best-effort: it must never get in the parent's way.
  }
}

// A random id for one page view. Not stored anywhere.
export function newVisitId() {
  try {
    if (crypto.randomUUID) return crypto.randomUUID()
  } catch { /* older browsers */ }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

// True only when Desk says it has the form. Never throws, and never takes longer than the timeout.
// Plain text, so the browser sends it at once instead of asking Desk for permission first; keepalive,
// so it still arrives if the parent leaves the page.
export async function sendToDesk(enquiry) {
  const asked = (async () => {
    const res = await fetch(DESK_URL, {
      method: 'POST',
      credentials: 'omit',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(enquiry),
    })
    return res.ok && (await res.json()).received === true
  })().catch(() => false)
  return Promise.race([asked, new Promise((done) => setTimeout(() => done(false), DESK_TIMEOUT_MS))])
}

// Did the lead reach us? Formspree's yes is enough; Desk's answer is waited for only without it.
export async function leadReceived(formspree, desk) {
  const emailed = await formspree.then((res) => res.ok, () => false)
  return emailed || desk
}

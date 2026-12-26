import { HOW_WE_TEACH } from '../data/howWeTeachCopy'
import { buildStepNote, newVisitId, questionsVersion, sendStep } from '../utils/desk'

// What /how-we-teach remembers for the tab, and what it tells Desk's Analytics. Shared by the
// page (the video) and its form.

const A = HOW_WE_TEACH.ask

// What Desk's Analytics counts for this page. With the video: opened → pressed play → started
// the form → sent. Until the video exists there is no play to count: opened → started → sent.
// The version code changes by itself when the video arrives, so the two never blend.
const FIRST = HOW_WE_TEACH.vsl.src ? { id: 'video', q: HOW_WE_TEACH.vsl.deskText } : { id: 'steps', q: HOW_WE_TEACH.steps.deskText }
const STEPS = [FIRST, { id: 'email', q: A.deskText }]
const VERSION = questionsVersion(STEPS)
const STORE = 'hwt'

// The visit's id and "sent" are kept for the tab, so a reload is not a second visit in Desk and
// shows the thanks again, never an empty form she might send twice.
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
export const keep = (value) => {
  memory = { ...kept(), ...value }
  try {
    window.sessionStorage.setItem(STORE, JSON.stringify(memory))
  } catch { /* see `memory` */ }
  watchers.forEach((changed) => changed())
}
export const onKept = (changed) => {
  watchers.add(changed)
  return () => watchers.delete(changed)
}
export const keptDone = () => kept().done === true
const visitId = () => {
  if (!kept().visit) keep({ visit: newVisitId() })
  return kept().visit
}

// Counted once per step and event for this visit, whichever part of the page says it.
const noted = new Set()
export function note(n, event) {
  const key = `${n}:${event}`
  if (noted.has(key)) return
  noted.add(key)
  const s = STEPS[n - 1]
  const ad = new URLSearchParams(window.location.search).get('utm_content') || ''
  sendStep(buildStepNote({ visit: visitId(), version: VERSION, step: n, steps: STEPS.length, event, question: s.id, questionText: s.q, ad }))
}
/** The video was played: the first step is answered. (Without a video, starting the form answers it.) */
export const notePlayed = () => note(1, 'answer')

export const EMAIL_FIELD_ID = 'hwt-email'

export const hasStarted = () => noted.has('2:view')

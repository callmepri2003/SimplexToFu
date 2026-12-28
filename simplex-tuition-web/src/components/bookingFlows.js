import { GROUNDWORK } from '../data/groundworkCopy'
import { FREE_DIAGNOSTIC } from '../data/freeDiagnosticCopy'
import { trackLead, trackSchedule } from '../hooks/useAnalytics'

// What makes one page's booking its own, for GroundworkBooking: its words, its screens and their
// order, and how a booking is counted. Everything else is shared.
//   steps:  the screens in order, each a list of blocks (year, child, parent, contact, where,
//           calendar). The last screen's button books.
//   places: where the hour can happen. `desk` is one of the two answers Desk takes (home, centre);
//           `label` is the words for the email, the sheet and the calendar; `address` stands in
//           for a street address when there is none to ask for.
//   track:  called once the booking is received, never before.
//   deskConcern: words for Desk's free-text `concern`, if the page has any to add.
//   footContact: whether the foot of the card offers a text or a call.

// /groundwork: exactly as it has always been.
export const GROUNDWORK_FLOW = {
  copy: GROUNDWORK,
  offer: { id: 'groundwork', subject: 'New Groundwork diagnostic booking', name: 'Groundwork diagnostic' },
  steps: [
    { id: 'year', blocks: ['year'] },
    { id: 'child', blocks: ['child'] },
    { id: 'parent', blocks: ['parent'] },
    { id: 'contact', blocks: ['contact'] },
    { id: 'when', blocks: ['where', 'calendar'] },
  ],
  askEmail: true,
  places: {
    home: { desk: 'home', label: 'In our home' },
    centre: { desk: 'centre', label: 'At the Austral space' },
  },
  track: trackLead,
  deskConcern: null,
  footContact: true,
}

// /free-diagnostic: reached from the owner's emails. The day and time come before her name and
// number, so the last button can name the time; no email is asked for (we have it).
//
// Desk takes this as a Groundwork booking, the one shape it knows for a booked time, and it is
// not changed for this page. So what Desk has no field for travels in words it already keeps:
// the page and offer in `page` and `place`, which email she came from in `channelDetail`, and all
// three again in `concern`. Desk knows two places only, so an online booking goes as `home` with
// "Online (video call)" where the street address would be; the calendar script reads "home" in
// the label the same way and puts those words where the address goes.
export const FREE_DIAGNOSTIC_FLOW = {
  copy: FREE_DIAGNOSTIC,
  offer: { id: 'free-diagnostic', subject: 'New free maths diagnostic booking', name: 'Free maths diagnostic' },
  steps: [
    { id: 'year', blocks: ['year'] },
    { id: 'child', blocks: ['child'] },
    { id: 'where', blocks: ['where'] },
    { id: 'when', blocks: ['calendar'] },
    { id: 'contact', blocks: ['parent', 'contact'] },
  ],
  askEmail: false,
  places: {
    home: { desk: 'home', label: 'In our home' },
    centre: { desk: 'centre', label: 'At the Austral space' },
    online: { desk: 'home', label: 'Online (from their home)', address: 'Online (video call)' },
  },
  track: trackSchedule,
  deskConcern: ({ where, attribution }) => ['Free maths diagnostic (free-diagnostic)', attribution.utm_content, where].filter(Boolean).join(' · '),
  footContact: false,
}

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

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildDeskEnquiry, DESK_TIMEOUT_MS, DESK_URL, leadReceived, sendToDesk } from './desk'

const attribution = { channel: 'Google', channel_detail: 'Google Business Profile' }
const answer = (status, body) => new Response(JSON.stringify(body), { status })

describe('what goes to Desk', () => {
  it('keeps the parent’s words, where the form was and how they found us', () => {
    const e = buildDeskEnquiry({ form: 'call-back', name: 'Nadia', phone: '0412 999 888', year: 'Year 5', concern: 'The school said something', location: 'hero', suburb: 'Leppington', attribution })
    expect(e).toEqual({
      form: 'call-back', name: 'Nadia', phone: '0412 999 888', email: '', year: 'Year 5',
      concern: 'The school said something', stuckOn: '', channel: 'Google', channelDetail: 'Google Business Profile',
      firstChannelDetail: '', page: '/', place: 'hero', suburb: 'Leppington', trap: '',
    })
  })

  it('cuts anything too long for Desk, so a long answer never costs a lead', () => {
    const e = buildDeskEnquiry({ form: 'groundwork', name: 'n'.repeat(500), phone: '1'.repeat(500), year: 'Year 5', location: 'x', attribution, booking: { child: 'c'.repeat(500), slotStart: '2026-11-04T16:00:00+11:00', where: 'home', address: 'a'.repeat(500) } })
    expect([e.name.length, e.phone.length, e.child.length, e.address.length]).toEqual([120, 40, 60, 200])
  })
})

describe('sendToDesk', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

  it('sends plain text without cookies, in a way that outlives the page, and says yes only when Desk does', async () => {
    const fetch = vi.fn().mockResolvedValue(answer(200, { received: true }))
    vi.stubGlobal('fetch', fetch)
    await expect(sendToDesk({ name: 'Nadia' })).resolves.toBe(true)
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe(DESK_URL)
    expect(init).toMatchObject({ method: 'POST', credentials: 'omit', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' } })
    expect(JSON.parse(init.body)).toEqual({ name: 'Nadia' })
  })

  it.each([
    ['refuses', () => Promise.resolve(answer(429, { error: {} }))],
    ['answers with something else', () => Promise.resolve(new Response('<html>'))],
    ['cannot be reached', () => Promise.reject(new TypeError('offline'))],
  ])('is a quiet no when Desk %s', async (_, reply) => {
    vi.stubGlobal('fetch', vi.fn(reply))
    await expect(sendToDesk({})).resolves.toBe(false)
  })

  it('gives up waiting on a frozen Desk', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    const sent = sendToDesk({})
    await vi.advanceTimersByTimeAsync(DESK_TIMEOUT_MS)
    await expect(sent).resolves.toBe(false)
  })
})

describe('leadReceived', () => {
  const never = new Promise(() => {})
  it('does not wait for Desk when Formspree has it', async () => {
    await expect(leadReceived(Promise.resolve({ ok: true }), never)).resolves.toBe(true)
  })
  it('counts the lead as received when only Desk has it', async () => {
    await expect(leadReceived(Promise.resolve({ ok: false }), Promise.resolve(true))).resolves.toBe(true)
    await expect(leadReceived(Promise.reject(new Error('down')), Promise.resolve(true))).resolves.toBe(true)
  })
  it('is an error only when neither has it', async () => {
    await expect(leadReceived(Promise.reject(new Error('down')), Promise.resolve(false))).resolves.toBe(false)
  })
})

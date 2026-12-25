import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildDeskEnquiry, buildLandingEnquiry, buildStepNote, DESK_TIMEOUT_MS, DESK_URL, isLiveSite, isRobot, leadReceived, newVisitId, questionsVersion, sendStep, sendToDesk } from './desk'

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

describe('a landing page form, told to Desk as words', () => {
  const questions = [
    { question: 'Which one sounds most like your child?', answer: 'Falling a bit behind in class' },
    { question: 'What year will they be in next year?', answer: 'Year 5 or 6' },
  ]

  it('sends only name, phone and each question with its answer: no year or concern of its own', () => {
    const e = buildLandingEnquiry({ formName: 'Next year maths', name: 'Nadia', phone: '0412 999 888', questions, location: 'next-year', attribution, visit: 'abc' })
    expect(e).toEqual({
      form: 'landing', formName: 'Next year maths', name: 'Nadia', phone: '0412 999 888', questions,
      channel: 'Google', channelDetail: 'Google Business Profile', firstChannelDetail: '',
      page: '/', place: 'next-year', trap: '', visit: 'abc',
    })
  })

  it('keeps within Desk’s limits, so a reworded question never costs a lead', () => {
    const many = Array.from({ length: 25 }, () => ({ question: 'q'.repeat(90), answer: 'a'.repeat(900) }))
    const e = buildLandingEnquiry({ formName: 'f'.repeat(90), name: 'N', phone: '1', questions: many, location: 'x', attribution })
    expect(e.questions).toHaveLength(20)
    expect([e.questions[0].question.length, e.questions[0].answer.length, e.formName.length]).toEqual([60, 500, 60])
    expect(e).not.toHaveProperty('visit')
  })
})

describe('step counts for Desk', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('carries counts only: which step, of how many, shown or answered, never what was picked', () => {
    const n = buildStepNote({ visit: 'abc', version: 'v1', step: 2, steps: 5, event: 'answer', question: 'year', questionText: 'What year will they be in next year?', ad: 'gw-ad-10' })
    expect(n).toEqual({ page: '/', visit: 'abc', version: 'v1', step: 2, steps: 5, event: 'answer', question: 'year', questionText: 'What year will they be in next year?', ad: 'gw-ad-10', trap: '' })
    expect(buildStepNote({ visit: 'abc', step: 1, steps: 5, event: 'view', question: 'situation', questionText: 'q' })).not.toHaveProperty('ad')
  })

  it('is only sent from the live site, so local runs, previews and tests count nothing', () => {
    expect(isLiveSite('www.simplextuition.com.au')).toBe(true)
    expect(isLiveSite('simplextuition.com.au')).toBe(true)
    expect(isLiveSite('localhost')).toBe(false)
    expect(isLiveSite('simplex-tuition-web-git-x.vercel.app')).toBe(false)
    const beacon = vi.fn(() => true)
    vi.stubGlobal('navigator', { sendBeacon: beacon })
    sendStep({ step: 1 })
    expect(beacon).not.toHaveBeenCalled()
  })

  it('counts a visit only when it arrived through an ad link, so our own visits and strays add nothing', () => {
    const beacon = vi.fn(() => true)
    vi.stubGlobal('navigator', { sendBeacon: beacon, userAgent: 'Mozilla/5.0 (iPhone)' })
    sendStep({ step: 1 }, 'simplextuition.com.au')
    sendStep({ step: 1, ad: '' }, 'simplextuition.com.au')
    expect(beacon).not.toHaveBeenCalled()
    sendStep({ step: 1, ad: 'gw-ad-13' }, 'simplextuition.com.au')
    expect(beacon).toHaveBeenCalledTimes(1)
  })

  it('counts no robot, even one that followed an ad link', () => {
    for (const ua of ['facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)', 'Facebot', 'meta-externalagent/1.1', 'Mozilla/5.0 (compatible; Googlebot/2.1)', 'Mozilla/5.0 (compatible; bingbot/2.0)', 'Mozilla/5.0 HeadlessChrome/120', 'Slackbot-LinkExpanding 1.0', 'SomeCrawler', 'a spider', 'WhatsApp/2 preview']) {
      expect(isRobot({ userAgent: ua }), ua).toBe(true)
    }
    expect(isRobot({ userAgent: 'Mozilla/5.0 (iPhone)', webdriver: true })).toBe(true)
    expect(isRobot({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 [FBAN/FBIOS;FBAV/440.0]' })).toBe(false)
    expect(isRobot({ userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile Instagram 300.0' })).toBe(false)
    const beacon = vi.fn(() => true)
    vi.stubGlobal('navigator', { sendBeacon: beacon, userAgent: 'facebookexternalhit/1.1' })
    sendStep({ step: 1, ad: 'gw-ad-13' }, 'simplextuition.com.au')
    expect(beacon).not.toHaveBeenCalled()
  })

  it('gives each page view its own id', () => {
    expect(newVisitId()).not.toBe(newVisitId())
  })
})

describe('the version of a set of questions', () => {
  const qs = [{ id: 'year', q: 'What year?' }, { id: 'goal', q: 'What would help?' }, { id: 'contact', q: 'Where should we call you?' }]
  it('is the same for the same questions, and short enough for Desk', () => {
    expect(questionsVersion(qs)).toBe(questionsVersion(qs.map((q) => ({ ...q }))))
    expect(questionsVersion(qs)).toMatch(/^[0-9a-f]{16}$/)
  })
  it('changes by itself when words, order or number change', () => {
    const v = questionsVersion(qs)
    expect(questionsVersion([{ ...qs[0], q: 'Which year?' }, qs[1], qs[2]])).not.toBe(v)
    expect(questionsVersion([qs[1], qs[0], qs[2]])).not.toBe(v)
    expect(questionsVersion(qs.slice(1))).not.toBe(v)
  })
})

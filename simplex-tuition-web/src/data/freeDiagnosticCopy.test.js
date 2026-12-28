import { describe, it, expect } from 'vitest'
import { FREE_DIAGNOSTIC, FREE_DIAGNOSTIC_PATH } from './freeDiagnosticCopy'
import { REVIEWS } from './content'

// The same rules the other copy files are held to (WEBSITE_GUIDELINES §7, §9).
const BANNED = [/\belite\b/i, /excellence/i, /unlock/i, /potential/i, /guarantee/i, /struggling students/i]
const allCopy = () => JSON.stringify(FREE_DIAGNOSTIC, (k, v) => (typeof v === 'function' ? v('x', 'y') : v instanceof RegExp ? '' : v))

describe('free diagnostic copy', () => {
  it('lives at /free-diagnostic', () => {
    expect(FREE_DIAGNOSTIC_PATH).toBe('/free-diagnostic')
  })

  it('uses none of the banned marketing words and never shows a price', () => {
    const copy = allCopy()
    BANNED.forEach((re) => expect(copy).not.toMatch(re))
    expect(copy).not.toMatch(/\$/)
  })

  it('has one highlighter swipe in the h1, behind 2 to 4 words, and the h1 is not a question', () => {
    const [before, swipe, after] = FREE_DIAGNOSTIC.hero.h1
    const words = swipe.trim().split(/\s+/).length
    expect(words).toBeGreaterThanOrEqual(2)
    expect(words).toBeLessThanOrEqual(4)
    expect(`${before}${swipe}${after}`).not.toMatch(/\?/)
    expect(`${before}${swipe}${after}`).toBe('Find out exactly where your child stands in maths.')
  })

  it('every section heading is a sentence with a full stop', () => {
    const c = FREE_DIAGNOSTIC
    ;[c.hour.h2, c.who.h2, c.questions.h2, c.book.h2].forEach((h) => expect(h).toMatch(/\.$/))
  })

  it('uses the words of the emails she has been reading', () => {
    const copy = allCopy()
    expect(FREE_DIAGNOSTIC.hero.h1.join('')).toMatch(/where your child stands/)
    expect(copy).toMatch(/skill by skill/)
    expect(copy).toMatch(/one-page summary/)
    expect(copy).toMatch(/free maths diagnostic/)
  })

  it('says once that the hour is the child’s first lesson with us, and that it is free', () => {
    expect(allCopy().match(/first lesson with us/g)).toHaveLength(1)
    expect(FREE_DIAGNOSTIC.questions.list[0].a).toMatch(/first lesson with us, and it is free/)
  })

  it('never calls the hour a trial, and never borrows the Groundwork product’s promises', () => {
    const copy = allCopy()
    expect(copy).not.toMatch(/\btrial\b/i)
    expect(copy).not.toMatch(/tablet|\bapp\b|7 days|your phone/i)
  })

  it('is a booking, never a call-back, and never asks for an email address', () => {
    const copy = allCopy()
    expect(copy).not.toMatch(/\bcall you|call back|\bring you/i)
    expect(FREE_DIAGNOSTIC.book.steps.contact).not.toHaveProperty('email')
    expect(FREE_DIAGNOSTIC.book.steps.contact.note).toMatch(/confirmation text/)
    expect(FREE_DIAGNOSTIC.book.submitFor('Tue 4 Nov, 4:00pm')).toBe('Book Tue 4 Nov, 4:00pm')
  })

  it('has three steps for the hour and three questions, each question asked and answered in sentences', () => {
    expect(FREE_DIAGNOSTIC.hour.steps).toHaveLength(3)
    FREE_DIAGNOSTIC.hour.steps.forEach((s) => expect(s).toMatch(/\.$/))
    expect(FREE_DIAGNOSTIC.questions.list).toHaveLength(3)
    FREE_DIAGNOSTIC.questions.list.forEach((x) => {
      expect(x.q).toMatch(/\?$/)
      expect(x.a).toMatch(/\.$/)
    })
  })

  it('says who teaches in the owner’s own words, with the two checks a parent asks about', () => {
    expect(FREE_DIAGNOSTIC.who.body).toMatch(/^I am Pri\./)
    expect(FREE_DIAGNOSTIC.who.body).toMatch(/ATAR of 95 or higher/)
    expect(FREE_DIAGNOSTIC.who.body).toMatch(/Every tutor has a Working With Children Check\./)
  })

  it('quotes only reviews the site already shows, at most two', () => {
    const picked = FREE_DIAGNOSTIC.who.reviewsMatching.map((re) => REVIEWS.find((r) => re.test(r.quote)))
    expect(picked.length).toBeLessThanOrEqual(2)
    picked.forEach((r) => expect(r).toBeTruthy())
    expect(FREE_DIAGNOSTIC.who.reviewsNote(13)).toBe('5.0 from 13 Google reviews')
  })

  it('has a place for the video, empty until it is filmed', () => {
    expect(FREE_DIAGNOSTIC.vsl).toHaveProperty('src')
    // A set video must be a file this site serves, with a first frame to show before it plays.
    if (FREE_DIAGNOSTIC.vsl.src) {
      expect(FREE_DIAGNOSTIC.vsl.src).toMatch(/^\/video\//)
      expect(FREE_DIAGNOSTIC.vsl.poster).not.toBe('')
    }
  })

  it('thanks her, says Pri will text to confirm, and asks for the school report', () => {
    const t = FREE_DIAGNOSTIC.thanks
    expect(t.h1('Yusuf').join('')).toBe('Yusuf’s free maths diagnostic is booked.')
    expect(t.body).toBe('Pri will text you to confirm. Please have your child’s last school report ready. If you need to change the time, reply to my email.')
  })

  it('never says the confirmation text is automatic, instant or already sent: a person sends it', () => {
    expect(allCopy()).not.toMatch(/on its way|automatic|instant|right away|straight away|immediately|has been sent|have sent|just sent|we sent|as soon as/i)
  })
})

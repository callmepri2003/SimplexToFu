import { describe, it, expect } from 'vitest'
import { HOW_WE_TEACH, HOW_WE_TEACH_PATH } from './howWeTeachCopy'

// The same rules the other copy files are held to (WEBSITE_GUIDELINES §7, §9).
const BANNED = [/\belite\b/i, /excellence/i, /unlock/i, /potential/i, /guarantee/i, /struggling students/i]
const allCopy = () => JSON.stringify(HOW_WE_TEACH, (k, v) => (typeof v === 'function' ? v('x') : v))

describe('how we teach copy', () => {
  it('lives at /how-we-teach', () => {
    expect(HOW_WE_TEACH_PATH).toBe('/how-we-teach')
  })

  it('uses none of the banned marketing words and never shows a price', () => {
    const copy = allCopy()
    BANNED.forEach((re) => expect(copy).not.toMatch(re))
    expect(copy).not.toMatch(/\$\d+/)
  })

  it('has one highlighter swipe in the h1, behind 2 to 4 words, and the h1 is not a question', () => {
    const [before, swipe, after] = HOW_WE_TEACH.hero.h1
    const words = swipe.trim().split(/\s+/).length
    expect(words).toBeGreaterThanOrEqual(2)
    expect(words).toBeLessThanOrEqual(4)
    expect(`${before}${swipe}${after}`).not.toMatch(/\?/)
  })

  it('keeps the promise the ad makes: exactly four steps, named in the headline', () => {
    expect(HOW_WE_TEACH.steps.list).toHaveLength(4)
    expect(HOW_WE_TEACH.hero.h1.join('')).toMatch(/4 steps/)
  })

  it('has a place for the video, empty until it is filmed', () => {
    expect(HOW_WE_TEACH.vsl).toHaveProperty('src')
    expect(HOW_WE_TEACH.vsl.title).toMatch(/4 steps/)
    // A set video must be a file this site serves, with a first frame to show before it plays.
    if (HOW_WE_TEACH.vsl.src) {
      expect(HOW_WE_TEACH.vsl.src).toMatch(/^\/video\//)
      expect(HOW_WE_TEACH.vsl.poster).not.toBe('')
    }
  })

  it('holds the video’s place with the four steps in writing, each short: a title and at most one line of how', () => {
    HOW_WE_TEACH.steps.list.forEach((step) => {
      expect(step.title).toMatch(/\.$/)
      expect(step.title.length, step.title).toBeLessThanOrEqual(60)
      expect(step.body.length, step.title).toBeLessThanOrEqual(80)
      if (step.body) expect(step.body, step.title).toMatch(/\.$/)
    })
    const all = HOW_WE_TEACH.steps.list.map((s) => `${s.title} ${s.body}`).join(' ')
    expect(all).toMatch(/free first lesson/)
    expect(all).toMatch(/tablet/)
    expect(all).toMatch(/one-on-one/)
  })

  it('asks only for an email, to send our prices, and promises a real person and no phone call', () => {
    const a = HOW_WE_TEACH.ask
    expect(a.button).toBe('Email me pricing')
    expect(a.h2).toBe('Get our prices by email.')
    expect(a.label).toMatch(/email/i)
    expect(a.foot).toMatch(/real person/i)
    expect(a.foot).toMatch(/no phone call/i)
    // Never "one email": a later follow-up must not break a promise.
    expect(JSON.stringify(HOW_WE_TEACH)).not.toMatch(/one email/i)
    expect(JSON.stringify(a)).not.toMatch(/mobile|your number/i)
    // A person writes back, so the promise is a day, never "instantly" or "now".
    expect(a.done.h).toMatch(/prices within 24 hours/)
    expect(HOW_WE_TEACH.final.cta).toBe(a.button)
  })

  it('does not list the cost question: the price is what the email is for', () => {
    expect(HOW_WE_TEACH.faqQuestions).toHaveLength(3)
    expect(HOW_WE_TEACH.faqQuestions.join(' ')).not.toMatch(/cost/i)
  })

  it('every section heading is a sentence with a full stop', () => {
    ;[HOW_WE_TEACH.faqTitle, HOW_WE_TEACH.final.h2, HOW_WE_TEACH.ask.done.h].forEach((h) => expect(h).toMatch(/\.$/))
  })

  it('only picks FAQs that exist on the site, so none silently disappear', async () => {
    const { FAQS } = await import('./content')
    HOW_WE_TEACH.faqQuestions.forEach((q) => expect(FAQS.map((f) => f.q), q).toContain(q))
  })
})

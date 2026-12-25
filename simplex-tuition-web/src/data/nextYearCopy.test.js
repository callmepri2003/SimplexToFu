import { describe, it, expect } from 'vitest'
import { NEXT_YEAR, NEXT_YEAR_PATH } from './nextYearCopy'

// The same rules the other copy files are held to (WEBSITE_GUIDELINES §7, §9).
const BANNED = [/\belite\b/i, /excellence/i, /unlock/i, /potential/i, /guarantee/i, /struggling students/i]
const allCopy = () => JSON.stringify(NEXT_YEAR, (k, v) => (typeof v === 'function' ? v('x') : v))

describe('next year copy', () => {
  it('lives at /next-year-maths', () => {
    expect(NEXT_YEAR_PATH).toBe('/next-year-maths')
  })

  it('uses none of the banned marketing words and never shows a price', () => {
    const copy = allCopy()
    BANNED.forEach((re) => expect(copy).not.toMatch(re))
    expect(copy).not.toMatch(/\$\d+/)
  })

  it('has one highlighter swipe in the h1, behind 2 to 4 words, and the h1 is not a question', () => {
    const [before, swipe, after] = NEXT_YEAR.hero.h1
    const words = swipe.trim().split(/\s+/).length
    expect(words).toBeGreaterThanOrEqual(2)
    expect(words).toBeLessThanOrEqual(4)
    expect(`${before}${swipe}${after}`).not.toMatch(/\?/)
  })

  it('every section heading is a sentence with a full stop', () => {
    ;[NEXT_YEAR.how.h2, NEXT_YEAR.faqTitle, NEXT_YEAR.final.h2].forEach((h) => expect(h).toMatch(/\.$/))
  })

  it('only picks FAQs that exist on the site, so none silently disappear', async () => {
    const { FAQS } = await import('./content')
    NEXT_YEAR.faqQuestions.forEach((q) => expect(FAQS.map((f) => f.q), q).toContain(q))
  })

  it('asks four multiple-choice questions, each with unique options, before the name and number', () => {
    const qs = NEXT_YEAR.form.questions
    expect(qs).toHaveLength(4)
    expect(new Set(qs.map((q) => q.id)).size).toBe(4)
    qs.forEach((q) => {
      expect(q.options.length, q.id).toBeGreaterThanOrEqual(2)
      expect(new Set(q.options.map((o) => o.id)).size, q.id).toBe(q.options.length)
    })
    expect(NEXT_YEAR.form.contact.name).toMatch(/name/i)
    expect(NEXT_YEAR.form.contact.phone).toMatch(/number/i)
  })
})

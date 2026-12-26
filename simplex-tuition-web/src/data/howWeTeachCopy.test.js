import { describe, it, expect } from 'vitest'
import { HOW_WE_TEACH, HOW_WE_TEACH_PATH, SKILLS } from './howWeTeachCopy'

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
    const [before, swipe, after] = HOW_WE_TEACH.steps.h1
    const words = swipe.trim().split(/\s+/).length
    expect(words).toBeGreaterThanOrEqual(2)
    expect(words).toBeLessThanOrEqual(4)
    expect(`${before}${swipe}${after}`).not.toMatch(/\?/)
  })

  it('keeps the promise the ad makes: exactly four steps, and the free first lesson on the same screen', () => {
    expect(HOW_WE_TEACH.steps.list).toHaveLength(4)
    expect(`${HOW_WE_TEACH.steps.h1.join('')}`).toMatch(/4 steps/)
    expect(HOW_WE_TEACH.steps.offer).toMatch(/first lesson is free/i)
    expect(HOW_WE_TEACH.steps.cta).toMatch(/free first lesson/i)
  })

  it('fleshes out every step: a box with a title and two to four dot points, each a full sentence', () => {
    HOW_WE_TEACH.steps.list.forEach((step) => {
      expect(step.title).toMatch(/\.$/)
      expect(step.points.length, step.title).toBeGreaterThanOrEqual(2)
      expect(step.points.length, step.title).toBeLessThanOrEqual(4)
      step.points.forEach((p) => expect(p, p).toMatch(/\.$/))
    })
  })

  it('says the mechanism outright: the counted skills map, following it back, and the first lesson on a tablet', async () => {
    const { default: chain } = await import('./skillsChain.json')
    expect(SKILLS).toBe(chain.skills.length)
    const all = HOW_WE_TEACH.steps.list.flatMap((s) => s.points).join(' ')
    expect(all).toContain(`${chain.skills.length} small skills`)
    expect(all).toMatch(/follow the map back/)
    expect(all).toMatch(/one hour/)
    expect(all).toMatch(/tablet/)
    expect(all).toMatch(/Green is a skill your child has/)
  })

  it('says before each tap what the next screen asks for', () => {
    expect(HOW_WE_TEACH.steps.next).toMatch(/one question/i)
    expect(HOW_WE_TEACH.steps.next).toMatch(/name and number/i)
  })

  it('asks one multiple-choice question with unique options, then the name and number', () => {
    const q = HOW_WE_TEACH.form.question
    expect(q.options.length).toBeGreaterThanOrEqual(2)
    expect(new Set(q.options.map((o) => o.id)).size).toBe(q.options.length)
    expect(HOW_WE_TEACH.form.contact.name).toMatch(/name/i)
    expect(HOW_WE_TEACH.form.contact.phone).toMatch(/number/i)
  })

  it('every section heading is a sentence with a full stop', () => {
    ;[HOW_WE_TEACH.faqTitle, HOW_WE_TEACH.final.h2].forEach((h) => expect(h).toMatch(/\.$/))
  })

  it('only picks FAQs that exist on the site, so none silently disappear', async () => {
    const { FAQS } = await import('./content')
    HOW_WE_TEACH.faqQuestions.forEach((q) => expect(FAQS.map((f) => f.q), q).toContain(q))
  })
})

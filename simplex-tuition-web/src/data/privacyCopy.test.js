import { describe, it } from 'vitest'
import { PRIVACY, PRIVACY_EMAIL, PRIVACY_PATH } from './privacyCopy'

const BANNED = [/\belite\b/i, /excellence/i, /unlock/i, /potential/i, /guarantee/i, /struggling/i, /\btrial\b/i]
const copy = JSON.stringify(PRIVACY)
const section = (id) => PRIVACY.sections.find((s) => s.id === id)

describe('privacy policy copy', () => {
  it('lives at /privacy', () => {
    expect(PRIVACY_PATH).toBe('/privacy')
  })

  it('uses none of the banned words and publishes no price', () => {
    BANNED.forEach((re) => expect(copy).not.toMatch(re))
    expect(copy).not.toMatch(/\$\s?\d/)
  })

  it('has one swipe in the h1, behind two to four words, and the h1 is not a question', () => {
    const words = PRIVACY.h1[1].trim().split(/\s+/)
    expect(words.length).toBeGreaterThanOrEqual(2)
    expect(words.length).toBeLessThanOrEqual(4)
    expect(PRIVACY.h1.join('')).not.toContain('?')
  })

  it('every section heading is a sentence with a full stop, and every section has a unique id', () => {
    ;[...PRIVACY.sections.map((s) => s.h2), PRIVACY.contact.h2].forEach((h) => expect(h).toMatch(/\.$/))
    const ids = PRIVACY.sections.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('says how to have information deleted, including what came from a Meta form, and by when', () => {
    const text = section('delete').body.join(' ')
    expect(text).toMatch(/delete/)
    expect(text).toMatch(/Facebook or Instagram form/)
    expect(text).toMatch(/within 30 days/)
  })

  it('names every company that handles the information, and that some are overseas', () => {
    const text = JSON.stringify(section('share'))
    ;['Meta', 'Google', 'Formspree', 'Twilio', 'Square', 'Supabase', 'Vercel'].forEach((n) => expect(text).toContain(n))
    expect(text).toMatch(/outside Australia/)
  })

  it('says calls may be recorded, and that we do not sell information', () => {
    expect(JSON.stringify(section('collect'))).toMatch(/may be recorded/)
    expect(JSON.stringify(section('use'))).toMatch(/do not sell/)
  })

  it('gives a dated page and a real address to write to', () => {
    expect(PRIVACY.updated).toMatch(/\d{1,2} \w+ \d{4}/)
    expect(PRIVACY_EMAIL).toBe('hello@simplextuition.com.au')
  })
})

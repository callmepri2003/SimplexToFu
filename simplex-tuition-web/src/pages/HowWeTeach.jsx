import { useEffect, useRef, useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import HowWeTeachForm from '../components/HowWeTeachForm'
import { EMAIL_FIELD_ID, notePlayed } from '../components/howWeTeachSteps'
import Reviews from '../components/sections/Reviews'
import FAQ from '../components/sections/FAQ'
import { ArrowRight, Stars } from '../components/icons'
import { FAQS, REVIEW_COUNT } from '../data/content'
import { HOW_WE_TEACH as COPY } from '../data/howWeTeachCopy'
import { trackEvent } from '../hooks/useAnalytics'
import { useSeo } from '../hooks/useSeo'
import { howWeTeachSeo } from '../seo/pages'
import '../styles/next-year.css'
import '../styles/how-we-teach.css'

const SEO = howWeTeachSeo()
const FAQ_ITEMS = COPY.faqQuestions.map((q) => FAQS.find((f) => f.q === q)).filter(Boolean)

// The right-hand side: the video that explains the four steps. Until it is filmed
// (COPY.vsl.src is empty), the four steps in writing hold its place.
function Explainer() {
  const v = COPY.vsl
  if (v.src) {
    return (
      <figure className="hwt-vsl" data-cy="hwt-vsl">
        <video className="hwt-vsl-frame" src={v.src} poster={v.poster || undefined} controls playsInline preload="metadata" aria-label={v.title}
          onPlay={() => {
            notePlayed()
            trackEvent('video_played', { location: 'how-we-teach' })
          }} />
      </figure>
    )
  }
  return (
    <ol className="hwt-steps" data-cy="hwt-steps">
      {COPY.steps.list.map((step, i) => (
        <li key={step.title}>
          <span className="hwt-num" aria-hidden="true">{i + 1}</span>
          <div><h2>{step.title}</h2>{step.body && <p>{step.body}</p>}</div>
        </li>
      ))}
    </ol>
  )
}

// Where the cold "See how we teach" ad lands. The owner's layout: a large headline and
// sub-headline across the top; under them the email form on the left and the video of the four
// steps on the right. On a phone: headline, video, form, with a button for the form at the
// bottom of the screen until the form is reached. The one ask is as small as the moment: an
// email address, to be sent our prices. Everything under that is the trust a stranger
// needs, and it sends her back to the form.
export default function HowWeTeach() {
  useSeo(SEO)

  // The phone's bottom button is for getting to the form. Once the form is on screen it has done
  // its job, and a second button with the same words under the form's own would only be noise.
  // The form's column is watched, not the form: the form becomes the thanks card once sent, and
  // the button must stay away then too.
  const [atForm, setAtForm] = useState(false)
  const formCol = useRef(null)
  useEffect(() => {
    const form = formCol.current
    if (!form || typeof IntersectionObserver !== 'function') return undefined
    const seen = new IntersectionObserver(([entry]) => setAtForm(entry.isIntersecting), { threshold: 0.25 })
    seen.observe(form)
    return () => seen.disconnect()
  }, [])

  // The page's buttons lead to the form, and put the cursor in its one field.
  const toForm = (location) => () => {
    trackEvent('cta_clicked', { location })
    setTimeout(() => document.getElementById(EMAIL_FIELD_ID)?.focus({ preventScroll: true }), 450)
  }

  return (
    <>
      <Header minimal />
      <main className="hwt" data-cy="how-we-teach-page">

        <section className="hwt-hero" data-cy="hwt-hero">
          <div className="wrap hwt-head">
            <p className="eyebrow hwt-eyebrow"><Stars /> <span>{COPY.trust.reviewsNote(REVIEW_COUNT)} · {COPY.hero.eyebrow}</span></p>
            <h1 data-cy="hero-headline">{COPY.hero.h1[0]}<span className="hl">{COPY.hero.h1[1]}</span>{COPY.hero.h1[2]}</h1>
            <p className="hwt-sub">{COPY.hero.sub}</p>
          </div>

          <div className="wrap hwt-grid">
            <div className="hwt-media">
              <Explainer />
              {/* Phone only: stays at the bottom of the screen until the form is reached. CSS
                  only, so it works before the page's code has arrived. */}
              <div className={`hwt-bar${atForm ? ' gone' : ''}`}>
                <a className="btn btn-primary btn-block" href="#email" onClick={toForm('how-we-teach-bar')} data-cy="hwt-start">{COPY.ask.button} <ArrowRight /></a>
              </div>
            </div>
            <div className="hwt-form-col" ref={formCol}>
              <HowWeTeachForm location="how-we-teach" />
            </div>
          </div>
        </section>

        <Reviews />
        <FAQ title={COPY.faqTitle} items={FAQ_ITEMS} />

        <section className="block final ny-final" data-cy="hwt-final">
          <div className="wrap ny-final-wrap">
            <h2>{COPY.final.h2}</h2>
            <p>{COPY.final.body}</p>
            <a className="btn btn-primary ny-final-btn" href="#email" onClick={toForm('how-we-teach-final')} data-cy="hwt-final-cta">{COPY.final.cta} <ArrowRight /></a>
            <p className="ny-final-note">{COPY.final.note}</p>
          </div>
        </section>

      </main>
      <Footer minimal />
    </>
  )
}
